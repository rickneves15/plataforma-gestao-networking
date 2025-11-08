import { intentions } from './intentions'
import { invites } from './invites'
import {
  meetingAttendance,
  meetingAttendanceRelations,
} from './meeting-attendance'
import { meetingRelations, meetings } from './meetings'
import { payments } from './payments'
import { referrals, referralsRelations } from './referrals'
import { thanks, thanksRelations } from './thanks'
import { userRelations, users } from './users'

export const schema = {
  intentions,
  invites,
  users,
  userRelations,
  referrals,
  referralsRelations,
  thanks,
  thanksRelations,
  meetings,
  meetingRelations,
  meetingAttendance,
  meetingAttendanceRelations,
  payments,
}
