import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Senha", type: "password" },
        impersonateToken: { label: "Impersonate", type: "text" }
      },
      async authorize(credentials) {
        if (credentials?.impersonateToken) {
          const imp = await prisma.impersonateToken.findUnique({ where: { token: credentials.impersonateToken }});
          if (!imp || imp.expiresAt < new Date()) throw new Error("Sessão de suporte expirada ou inválida.");
          
          const targetUser = await prisma.user.findUnique({ 
            where: { id: imp.targetUserId },
            include: { vendor: true }
          });
          if (!targetUser) throw new Error("Usuário não encontrado.");
          
          await prisma.impersonateToken.delete({ where: { id: imp.id } });
          
          return {
            id: targetUser.id,
            email: targetUser.email,
            name: `${targetUser.firstName} ${targetUser.lastName}`,
            vendorId: targetUser.vendorId,
            vendorUid: targetUser.vendor?.uid || "",
            role: targetUser.role,
            permissions: targetUser.permissions,
            originalAdminId: imp.adminId,
          };
        }

        if (!credentials?.email || !credentials?.password) {
          throw new Error("Credenciais inválidas");
        }

        const cleanEmail = credentials.email.toLowerCase().trim();
        const user =
          (await prisma.user.findUnique({
            where: { email: cleanEmail },
            include: { vendor: true },
          })) ||
          (await prisma.user.findUnique({
            where: { email: credentials.email.trim() },
            include: { vendor: true },
          }));

        if (!user || !user.password) {
          throw new Error("Usuário não encontrado");
        }

        const isPasswordCorrect = await bcrypt.compare(
          credentials.password,
          user.password.replace(/^\$2y\$/, '$2a$')
        );

        if (!isPasswordCorrect) {
          throw new Error("Senha incorreta");
        }

        return {
          id: user.id,
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          vendorId: user.vendorId,
          vendorUid: user.vendor?.uid || "",
          role: user.role,
          permissions: user.permissions,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.vendorId = (user as any).vendorId;
        token.vendorUid = (user as any).vendorUid;
        token.role = (user as any).role;
        token.permissions = (user as any).permissions;
        token.originalAdminId = (user as any).originalAdminId;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id;
        (session.user as any).vendorId = token.vendorId;
        (session.user as any).vendorUid = token.vendorUid;
        (session.user as any).role = token.role;
        (session.user as any).permissions = token.permissions;
        (session.user as any).originalAdminId = token.originalAdminId;
      }
      return session;
    },
  },
  debug: process.env.NODE_ENV === "development",
  secret: process.env.NEXTAUTH_SECRET,
};
