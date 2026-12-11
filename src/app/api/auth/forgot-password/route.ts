import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "O e-mail é obrigatório." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Não expomos se o usuário existe ou não por segurança
    if (!user) {
      return NextResponse.json({ message: "Se o e-mail existir, um link de recuperação será enviado." });
    }

    // Limpar tokens antigos
    await prisma.passwordResetToken.deleteMany({ where: { email: user.email }});

    // Gerar token
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hora

    // Salvar token
    await prisma.passwordResetToken.create({
      data: {
        email: user.email,
        token,
        expiresAt,
      }
    });

    const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3001'}/auth/reset-password?token=${token}`;
    
    await sendPasswordResetEmail(user.email, resetUrl);

    return NextResponse.json({ message: "Se o e-mail existir, um link de recuperação será enviado." });
  } catch (error) {
    console.error("[FORGOT_PASSWORD_ERROR]", error);
    return NextResponse.json({ error: "Erro interno no servidor." }, { status: 500 });
  }
}
