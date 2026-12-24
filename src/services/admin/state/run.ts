import { toast } from '@/lib/components/ui/toast'
import { toastError } from './reason'

/** 관리자 저장의 공통 흐름. 겹쳐 누르지 못하게 하고, 끝나면 화면을 새로 읽고, 결과나 까닭을 알린다. */
export async function runSave(model: { busy: boolean }, work: () => Promise<unknown>, refresh: () => Promise<unknown>, done?: string): Promise<boolean> {
  if (model.busy) return false
  model.busy = true
  try {
    await work()
    await refresh()
    if (done) toast.success(done)
    return true
  } catch (error) {
    toastError(error)
    await refresh()
    return false
  } finally {
    model.busy = false
  }
}
