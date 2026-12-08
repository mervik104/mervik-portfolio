import { DISCORD } from '../../app/data/contacts'
import { redirectTo } from '../utils/redirect'

export default defineEventHandler(event => redirectTo(event, DISCORD))
