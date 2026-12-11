import nodemailer from 'nodemailer';

function getResendApiKey(): string {
  if (process.env.RESEND_API_KEY) return process.env.RESEND_API_KEY;
  if (process.env.SMTP_PASS && process.env.SMTP_PASS.startsWith('re_')) {
    return process.env.SMTP_PASS;
  }
  return '';
}

async function sendViaResend(toEmail: string, subject: string, htmlContent: string, apiKey: string) {
  const fromEmail = process.env.EMAIL_FROM || 'Noé Flow <suporte@noeflow.com>';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      subject,
      html: htmlContent,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    console.error('[Resend API Error]', data);
    return { success: false, error: data.message || JSON.stringify(data) };
  }
  console.log(`[Resend API Success] E-mail enviado para ${toEmail} | ID: ${data.id}`);
  return { success: true, id: data.id };
}

export async function sendWelcomeEmail(toEmail: string, name: string, tempPass?: string) {
  try {
    const origin = process.env.NEXTAUTH_URL || 'https://noeflow.com';
    const isGeneratedPass = tempPass && tempPass.startsWith("Bio@");
    const passwordLabel = isGeneratedPass ? "Senha Inicial:" : "Senha de Acesso:";
    const passwordValue = tempPass || "A senha definida ao criar seu Mini-Site";

    const htmlContent = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; color: #1e293b;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #7c3aed; font-size: 24px; font-weight: 800; margin: 0 0 8px 0;">Noé Flow • Link na Bio</h1>
          <p style="color: #64748b; font-size: 14px; margin: 0;">Seu acesso foi liberado com sucesso!</p>
        </div>
        
        <p style="font-size: 16px; line-height: 1.6; margin-bottom: 16px;">Olá <strong>${name}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.6; color: #475569; margin-bottom: 24px;">
          Seu pagamento foi confirmado e a sua conta já está pronta com seu Mini-Site liberado para você faturar mais!
        </p>

        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 20px; border-radius: 12px; margin-bottom: 28px;">
          <p style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin: 0 0 12px 0;">Seus Dados de Acesso:</p>
          <p style="margin: 8px 0; font-size: 15px;"><strong>E-mail (Login):</strong> <span style="color: #0f172a; font-family: monospace;">${toEmail}</span></p>
          <p style="margin: 8px 0; font-size: 15px;"><strong>${passwordLabel}</strong> <span style="font-family: monospace; font-weight: bold; background: #e0e7ff; color: #4338ca; padding: 4px 8px; border-radius: 6px;">${passwordValue}</span></p>
        </div>

        <div style="text-align: center; margin: 32px 0;">
          <a href="${origin}/biosite/login" style="display: inline-block; background: linear-gradient(135deg, #7c3aed, #6366f1); color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 15px; box-shadow: 0 4px 12px rgba(124, 58, 237, 0.25);">ACESSAR MINHA CONTA</a>
        </div>

        <p style="font-size: 13px; color: #94a3b8; text-align: center; line-height: 1.5; margin-top: 24px;">
          Você pode acessar seu painel a qualquer momento usando seu e-mail e sua senha.
        </p>
        <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 24px 0;" />
        <p style="font-size: 12px; color: #94a3b8; text-align: center; margin: 0;">Noé Flow &copy; ${new Date().getFullYear()} - Todos os direitos reservados.</p>
      </div>
    `;

    const resendKey = getResendApiKey();
    if (resendKey) {
      return await sendViaResend(toEmail, 'Bem-vindo à Plataforma! Seus dados de acesso.', htmlContent, resendKey);
    }

    if (!process.env.SMTP_USER) {
      console.warn("⚠️ SMTP_USER não configurado no .env! O E-mail de boas-vindas foi gerado, mas NÃO foi enviado para a rede real.");
      console.log("-----------------------------------------");
      console.log(`Para: ${toEmail}`);
      console.log(`Assunto: Bem-vindo à Plataforma! Seus dados de acesso.`);
      console.log(`Senha Gerada: ${tempPass}`);
      console.log("-----------------------------------------");
      return { success: true, fake: true };
    }

    const fromAddress = process.env.EMAIL_FROM || (process.env.SMTP_USER.includes('@') ? `"Suporte Plataforma" <${process.env.SMTP_USER}>` : 'Noé Flow <onboarding@resend.dev>');

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.resend.com',
      port: parseInt(process.env.SMTP_PORT || '465'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      subject: 'Bem-vindo à Plataforma! Seus dados de acesso.',
      html: htmlContent,
    });

    console.log(`[Email] Boas vindas enviado para ${toEmail} | MessageID: ${info.messageId}`);
    return { success: true };
  } catch (error: any) {
    console.error("[Email Error] Erro ao enviar e-mail de boas-vindas:", error);
    return { success: false, error: error?.message || error };
  }
}

export async function sendPasswordResetEmail(toEmail: string, resetLink: string) {
  try {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
        <h2 style="color: #4f46e5; text-align: center;">Recuperação de Senha</h2>
        <p>Olá,</p>
        <p>Recebemos uma solicitação para redefinir a senha da sua conta no ZAP-APP (Noé).</p>
        <p>Para criar uma nova senha, clique no botão abaixo:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetLink}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">REDEFINIR SENHA</a>
        </div>
        <p style="font-size: 14px; color: #64748b;">Se você não solicitou a redefinição de senha, por favor ignore este e-mail. Este link é válido por 1 hora.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 11px; color: #94a3b8; text-align: center;">ZAP-APP &copy; ${new Date().getFullYear()} - Todos os direitos reservados.</p>
      </div>
    `;

    const resendKey = getResendApiKey();
    if (resendKey) {
      return await sendViaResend(toEmail, 'Redefinição de Senha ZAP-APP', htmlContent, resendKey);
    }

    if (!process.env.SMTP_USER) {
      console.warn("⚠️ SMTP_USER não configurado! E-mail de recuperação gerado, mas NÃO foi enviado para a rede real.");
      console.log("-----------------------------------------");
      console.log(`Para: ${toEmail}`);
      console.log(`Assunto: Redefinição de Senha ZAP-APP`);
      console.log(`Link de Recuperação: ${resetLink}`);
      console.log("-----------------------------------------");
      return { success: true, fake: true };
    }

    const fromAddress = process.env.EMAIL_FROM || (process.env.SMTP_USER.includes('@') ? `"Suporte Plataforma" <${process.env.SMTP_USER}>` : 'Noé Flow <onboarding@resend.dev>');

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.resend.com',
      port: parseInt(process.env.SMTP_PORT || '465'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      subject: 'Redefinição de Senha ZAP-APP',
      html: htmlContent,
    });

    console.log(`[Email] Recuperação de senha enviada para ${toEmail} | MessageID: ${info.messageId}`);
    return { success: true };
  } catch (error: any) {
    console.error("[Email Error] Erro ao enviar e-mail de recuperação:", error);
    return { success: false, error: error?.message || error };
  }
}

