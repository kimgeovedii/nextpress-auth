import { PrismaClient, JenisProyek, TimelineCategory, ProjectRole, ApprovalStatus } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Start seeding...');

  // --- 1. System Configuration (Rules & Rates) ---
  const configs = [
    { key: 'MAX_NON_PERSONIL_PCT', value: '40', description: 'Maximum percentage for Non-Personil costs (40%)' },
    { key: 'MAX_PERSIAPAN_PCT', value: '25', description: 'Maximum percentage for Persiapan BOP (25%)' },
    { key: 'MAX_PELAPORAN_PCT', value: '25', description: 'Maximum percentage for Pelaporan BOP (25%)' },
    // SME Rates (User Provided)
    { key: 'RATE_SME_SENIOR', value: '318750', description: 'Hourly Rate for SME Senior' },
    { key: 'RATE_SME_MIDDLE', value: '287500', description: 'Hourly Rate for SME Middle' },
    { key: 'RATE_SME_JUNIOR', value: '256250', description: 'Hourly Rate for SME Junior' },
  ];

  for (const config of configs) {
    await prisma.systemConfiguration.upsert({
      where: { key: config.key },
      update: config,
      create: config,
    });
  }
  console.log('Seeded System Configuration.');

  // --- 2. Roles ---
  console.log("Seeding Roles...");
  const roles = ["USER", "ADMIN", "SUPERADMIN"];
  for (const roleName of roles) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName },
    });
  }
  console.log('Seeded Roles.');

  // --- 3. Cost Components (Komponen, Jenis, Uraian) ---
  // A. Component Categories
  const compPersonil = await prisma.komponenBiaya.upsert({
    where: { code: 'PERSONIL' },
    update: {},
    create: { name: 'Biaya Personil', code: 'PERSONIL' },
  });

  const compNonPersonil = await prisma.komponenBiaya.upsert({
    where: { code: 'NON_PERSONIL' },
    update: {},
    create: { name: 'Biaya Non Personil', code: 'NON_PERSONIL' },
  });

  // B. Jenis Biaya (Sub-categories)
  const jenisHonor = await prisma.jenisBiaya.create({ data: { name: 'Honorarium' } }); // For Personil
  const jenisPerjalanan = await prisma.jenisBiaya.create({ data: { name: 'Perjalanan Dinas' } }); // For Non-Personil
  const jenisAkomodasi = await prisma.jenisBiaya.create({ data: { name: 'Akomodasi & Konsumsi' } });

  // C. Uraian Biaya (Specific Items)
  const uraianSmeSenior = await prisma.uraianBiaya.create({ data: { name: 'SME Senior' } });
  const uraianSmeMiddle = await prisma.uraianBiaya.create({ data: { name: 'SME Middle' } });
  const uraianTiket = await prisma.uraianBiaya.create({ data: { name: 'Tiket Pesawat' } });
  const uraianHotel = await prisma.uraianBiaya.create({ data: { name: 'Penginapan Hotel' } });


  console.log('Seeded Cost Components.');

  // --- 3. Dummy Project ---
  const projectCode = 'PROJ-001-LACC-2024';
  
  // Cleanup existing data for this project to ensure clean slate (Idempotency)
  const existingProject = await prisma.project.findUnique({ where: { kode_project: projectCode } });
  if (existingProject) {
    console.log(`Cleaning up existing data for project ${projectCode}...`);
    await prisma.bOP.deleteMany({ where: { projectId: existingProject.id } });
    await prisma.timelineAssignment.deleteMany({ where: { timelineItem: { timeline: { projectId: existingProject.id } } } });
    await prisma.timelineItem.deleteMany({ where: { timeline: { projectId: existingProject.id } } });
    await prisma.timeline.deleteMany({ where: { projectId: existingProject.id } });
    await prisma.projectTeamMember.deleteMany({ where: { projectId: existingProject.id } });
  }

  const project = await prisma.project.upsert({
    where: { kode_project: projectCode },
    update: {},
    create: {
      kode_project: projectCode,
      nama_project: 'Pelatihan Leadership Agri 2024',
      start_date: new Date('2024-03-01'),
      end_date: new Date('2024-03-05'),
      jenis_proyek: JenisProyek.LACC,
      jumlah_peserta: 50,
      pendapatan_lacc: 150000000,
      pendapatan_hotel: 50000000,
      total_pendapatan: 200000000,
      approvalStatus: ApprovalStatus.PENDING,
    }
  });
  console.log(`Seeded Project: ${project.nama_project}`);

  // --- 4. Team Members ---
  const teamLead = await prisma.projectTeamMember.create({
    data: {
      projectId: project.id,
      name: 'Budi Santoso',
      role: ProjectRole.SME_SENIOR,
    }
  });

  const teamMember = await prisma.projectTeamMember.create({
    data: {
      projectId: project.id,
      name: 'Siti Aminah',
      role: ProjectRole.SME_MIDDLE,
    }
  });
  console.log('Seeded Team Members.');

  // --- 5. Timelines ---
  const tlPersiapan = await prisma.timeline.create({
    data: {
      projectId: project.id,
      category: TimelineCategory.PERSIAPAN,
      items: {
        create: {
          name: 'Penyusunan Modul',
          date: new Date('2024-02-25'),
          assignments: {
            create: {
              teamMemberId: teamLead.id,
              hours: 8, // 1 Manday
              description: 'Drafting materi awal'
            }
          }
        }
      }
    }
  });

  const tlPelaksanaan = await prisma.timeline.create({
    data: {
      projectId: project.id,
      category: TimelineCategory.PELAKSANAAN,
      items: {
        create: {
          name: 'Sesi Training Hari 1',
          date: new Date('2024-03-01'),
          start_time: new Date('2024-03-01T08:00:00'),
          end_time: new Date('2024-03-01T17:00:00'),
          assignments: {
            create: {
              teamMemberId: teamLead.id,
              hours: 9, 
              description: 'Fasilitator Utama'
            }
          }
        }
      }
    }
  });
  console.log('Seeded Timelines.');

  // --- 6. BOP Items (Linked to Project & Timeline Category) ---
  // BOP 1: Honor SME Senior (Linked to Pelaksanaan)
  await prisma.bOP.create({
    data: {
      projectId: project.id,
      komponenBiayaId: compPersonil.id,
      jenisBiayaId: jenisHonor.id,
      uraianBiayaId: uraianSmeSenior.id,
      timelineCategory: TimelineCategory.PELAKSANAAN,
      qty: 9, // hours
      satuan: 'Jam',
      value: 318750,
      total_value: 9 * 318750,
      status: 'Draft',
    }
  });

  // BOP 2: Tiket Pesawat (Linked to Persiapan)
  await prisma.bOP.create({
    data: {
      projectId: project.id,
      komponenBiayaId: compNonPersonil.id,
      jenisBiayaId: jenisPerjalanan.id,
      uraianBiayaId: uraianTiket.id,
      timelineCategory: TimelineCategory.PERSIAPAN,
      qty: 1, 
      satuan: 'Pax',
      value: 2000000,
      total_value: 2000000,
      status: 'Draft',
    }
  });


  console.log('Seeded BOPs.');
  
  // --- 7. Users ---
  console.log("Seeding Users...");
  const bcrypt = require('bcryptjs');
  const defaultPassword = await bcrypt.hash('password123', 10);

  const adminRole = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
  const userRole = await prisma.role.findUnique({ where: { name: 'USER' } });

  if (adminRole && userRole) {
    // Upsert Admin User
    await prisma.user.upsert({
      where: { email: 'admin@agrotrack.com' },
      update: {},
      create: {
        email: 'admin@agrotrack.com',
        password: defaultPassword,
        nik: 'ADM001',
        nama: 'Super Admin AgroTrack',
        bod_minus: 0,
        job_grade: 'A',
        person_grade: 'A',
        golongan: '1',
        status_karyawan: 'Tetap',
        is_kontrak: false,
        unit_kerja: 'IT Center',
        jabatan: 'System Administrator',
        roleId: adminRole.id
      }
    });

    // Upsert Regular User
    await prisma.user.upsert({
      where: { email: 'farmer@agrotrack.com' },
      update: {},
      create: {
        email: 'farmer@agrotrack.com',
        password: defaultPassword,
        nik: 'FRM001',
        nama: 'Petani Teladan',
        bod_minus: 2,
        job_grade: 'C',
        person_grade: 'C',
        golongan: '3',
        status_karyawan: 'Kontrak',
        is_kontrak: true,
        unit_kerja: 'Lapangan',
        jabatan: 'Koordinator Lahan',
        roleId: userRole.id
      }
    });
    console.log('Seeded Users.');
  } else {
    console.warn("Roles not found, skipping user seeding");
  }

  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    // @ts-ignore
    process.exit(1);
  });
