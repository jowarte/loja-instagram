import { PrismaClient } from "@prisma/client";

const prismaClientSingleton = () => {
  return new PrismaClient();
};

type PrismaClientSingleton = ReturnType<typeof prismaClientSingleton>;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientSingleton | undefined;
  cronStarted?: boolean;
};

const prisma = globalForPrisma.prisma ?? prismaClientSingleton();

export { prisma };
export default prisma;

export async function getOrCreateDefaultVendor() {
  try {
    let vendor = await prisma.vendor.findFirst({
      orderBy: { createdAt: "asc" },
    });

    if (!vendor) {
      vendor = await prisma.vendor.create({
        data: {
          id: "vendor_main_01",
          name: "Empresa Principal",
          email: "admin@botvende.com",
          uid: "vendor_main_01",
          status: 1,
        },
      });
    }
    return vendor;
  } catch (error) {
    return {
      id: "vendor_main_01",
      name: "Empresa Principal",
      email: "admin@botvende.com",
      uid: "vendor_main_01",
      status: 1,
    };
  }
}

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// Inicializa o worker interno para agendamentos apenas no ambiente Node (Servidor)
if (typeof window === 'undefined' && !globalForPrisma.cronStarted) {
  globalForPrisma.cronStarted = true;
  
  setTimeout(() => {
    console.log("[CRON] Inicializando worker interno (1 min interval)...");
    setInterval(async () => {
      try {
        const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3001';
        const secret = process.env.CRON_SECRET || '';
        const url = `${baseUrl}/api/cron/scheduled-flows${secret ? `?secret=${secret}` : ''}`;
        
        const res = await fetch(url, { method: 'GET' });
        const data = await res.json();
        if (data && (data.flow?.processed > 0 || data.messages?.processed > 0)) {
           console.log("[CRON SUCCESS]", data.message);
        }
      } catch (err: any) {
        // Silenciar erros de rede caso o server esteja recarregando
      }
    }, 60 * 1000);
  }, 15000); // aguarda 15s antes do primeiro loop para garantir que o server iniciou
}
