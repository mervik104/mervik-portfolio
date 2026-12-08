import { TELEGRAM } from '../../app/data/contacts'
import { redirectTo } from '../utils/redirect'

export default defineEventHandler(event => redirectTo(event, TELEGRAM))
