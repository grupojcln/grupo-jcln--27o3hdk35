import 'jsr:@supabase/functions-js/edge-runtime.d.ts'

Deno.serve(async (req: Request) => {
  try {
    const payload = await req.json()
    const email = payload.record?.email || payload.email || 'Usuário'

    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

    if (RESEND_API_KEY) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: 'onboarding@resend.dev',
          to: 'cazuzaneto@hotmail.com',
          subject: 'Novo usuário registrado no Sistema JCLN',
          html: `<h2>Novo Registro Pendente</h2><p>O usuário <strong>${email}</strong> se cadastrou no sistema e aguarda aprovação de acesso na aba Configurações.</p>`,
        }),
      })

      if (!res.ok) {
        console.error('Failed to send email:', await res.text())
      }
    } else {
      console.log(
        `Mock Email to cazuzaneto@hotmail.com: Novo usuário aguardando aprovação - ${email}`,
      )
    }

    return new Response(JSON.stringify({ message: 'Email processado com sucesso.' }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
