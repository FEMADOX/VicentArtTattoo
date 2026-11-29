import { Button } from '@/components/ui/button'
import type { TattooVideoConfig } from '../utils/video-view'

type InkOriginalControlsProps = {
  video: TattooVideoConfig | undefined
  inDialog: boolean
  originalVisible: boolean
  status: string
  showOriginalDisabled: boolean
  onFinish: () => void
  onShowOriginal: () => void
  onShowViewer: () => void
  onShowRecordedViews: () => void
  onOriginalButton: (element: HTMLButtonElement | null) => void
}

const InkOriginalControls = ({ video, inDialog, originalVisible, status, showOriginalDisabled, onFinish, onShowOriginal, onShowViewer, onShowRecordedViews, onOriginalButton }: InkOriginalControlsProps) => {
  if (video)
    return (
      <>
        <Button variant="outline" onClick={onFinish} disabled={status === 'complete'}>Skip drawing</Button>
        <Button ref={onOriginalButton} variant="outline" onClick={inDialog && originalVisible ? onShowRecordedViews : onShowViewer} disabled={status !== 'complete'}>{inDialog && originalVisible ? 'Explore recorded views' : 'Original photo'}</Button>
      </>
    )

  if (inDialog)
    return (
      <>
        <Button variant="outline" onClick={onFinish} disabled={status === 'complete'}>Skip drawing</Button>
        <Button variant="outline" onClick={onShowOriginal} disabled={showOriginalDisabled}>Show original</Button>
      </>
    )
  return <Button variant="outline" onClick={onShowOriginal} disabled={showOriginalDisabled}>Show original</Button>
}

export default InkOriginalControls
