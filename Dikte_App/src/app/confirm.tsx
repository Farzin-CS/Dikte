// One "are you sure?" question for the whole app, asked from code: if (await confirm({...})) ...
import { useState } from 'react'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle, createConfirm } from '@/components/liquid-glass/glass-dialog'

type Q = { title: string; text: string; yes: string }
const ask = createConfirm()
let q: Q = { title: '', text: '', yes: '' }
let show: (q: Q) => void = () => {}

export function confirm(next: Q): Promise<boolean> {
  q = next
  show(next)
  return ask() as Promise<boolean>
}

export function ConfirmDialog() {
  const [cur, setCur] = useState<Q>(q)
  show = setCur
  return (
    <GlassDialog alert controller={ask.controller}>
      <GlassDialogContent>
        <GlassDialogTitle>{cur.title}</GlassDialogTitle>
        <GlassDialogDescription>{cur.text}</GlassDialogDescription>
        <GlassDialogFooter>
          <GlassDialogClose>نه، بماند</GlassDialogClose>
          <GlassDialogClose variant="destructive" value="confirm">{cur.yes}</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
