
import axios from "axios";
import { prisma } from "../../config/prisma";
import FormData from "form-data";
import bcrypt from "bcryptjs";

export class UserSyncService {
  private apiUrl = process.env.API_URL || "http://localhost:4000/mock-api/users";
  private apiKey = process.env.API_KEY || "mock-api-key";

  async syncUsers() {
    // ...
    try {
      const formData = new FormData();
      formData.append("app", "kms_user");
      formData.append("key", this.apiKey);
      formData.append("kategori", "data_personalia");
      formData.append("nik", "-all");

      const response = await axios.post(this.apiUrl, formData, {
        // @ts-ignore
        headers: (formData as any).getHeaders()
      });

      const result = response.data;
      console.log("External API Status:", response.status);
      console.log("External API Response:", JSON.stringify(result, null, 2));

      if (result.status !== 1 || result.code !== "100") {
        throw new Error(`External API Error: ${result.code}`);
      }

      const usersData = result.data;
      const defaultRole = await prisma.role.findUnique({ where: { name: "USER" } });
      let syncedCount = 0;

      for (const userData of usersData) {
        const nik = userData.nik;
        const email = userData.email;

        if (!nik || !email) continue; // Skip invalid records

        const existingUser = await prisma.user.findUnique({ 
            where: { nik } 
        });

        const commonFields = {
            nama: userData.nama,
            bod_minus: userData.bod_minus ? parseInt(userData.bod_minus) : 0,
            job_grade: userData.job_grade || "",
            person_grade: userData.person_grade || "",
            golongan: userData.golongan || "",
            status_karyawan: userData.status_karyawan,
            is_kontrak: userData.is_kontrak === "1",
            unit_kerja: userData.unit_kerja,
            jabatan: userData.jabatan,
            email: email // Update email if changed
        };

        if (existingUser) {
            await prisma.user.update({
                where: { id: existingUser.id },
                data: commonFields
            });
        } else {
            // New User
            const hashedPassword = await bcrypt.hash(nik, 10); // Default password = NIK

            await prisma.user.create({
                data: {
                    ...commonFields,
                    nik: nik,
                    password: hashedPassword,
                    roleId: defaultRole?.id
                }
            });
        }
        syncedCount++;
      }
      
      return { synced: syncedCount, total: usersData.length };
    } catch (error: any) {
       console.error("Sync Error Full:", error);
       if (error.response) {
         console.error("Response Data:", JSON.stringify(error.response.data, null, 2));
       }
       throw error;
    }
  }
}
