'use client'

import { useState } from 'react'
import { NewReferralForm } from '~/components/forms/new-referral-form'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog'
import { Spinner } from '~/components/ui/spinner'
import { useReferrals } from '~/hooks/use-referrals'

export function NewReferralsDialog() {
  const { createIsStatus } = useReferrals()
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="cursor-pointer" size="sm" variant="outline">
          Nova Indicação
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Formulário de Nova Indicação</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <NewReferralForm callback={() => setOpen(false)} />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button
            form="new-referral-form"
            type="submit"
            disabled={createIsStatus === 'pending'}
          >
            {createIsStatus === 'pending' && <Spinner />}
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
