// Supabase Edge Function — Follow-Up Reminder Cron
// Triggered via Supabase pg_cron or Edge Function scheduler.
// Finds applications that haven't been updated in 7+ days
// with status = "applied" and sends a reminder.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

Deno.serve(async () => {
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  // Find stale "applied" applications with no follow-up scheduled
  const { data: staleApps, error } = await supabase
    .from('applications')
    .select('id, user_id, company, job_title, applied_date')
    .eq('status', 'applied')
    .lt('applied_date', sevenDaysAgo.toISOString().split('T')[0])
    .is('follow_up_date', null)

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  }

  // Create reminders for each stale application
  const reminders = (staleApps || []).map((app) => ({
    application_id: app.id,
    user_id: app.user_id,
    remind_at: new Date().toISOString(),
    message: `Follow up on your ${app.job_title} application at ${app.company} — it's been over a week!`,
  }))

  if (reminders.length > 0) {
    const { error: insertError } = await supabase
      .from('reminders')
      .insert(reminders)

    if (insertError) {
      return new Response(JSON.stringify({ error: insertError.message }), { status: 500 })
    }

    // Mark applications so we don't re-remind
    const ids = staleApps!.map((a) => a.id)
    await supabase
      .from('applications')
      .update({ follow_up_date: new Date().toISOString().split('T')[0] })
      .in('id', ids)
  }

  return new Response(
    JSON.stringify({
      processed: reminders.length,
      message: `Sent ${reminders.length} follow-up reminders`,
    }),
    { headers: { 'Content-Type': 'application/json' } }
  )
})
