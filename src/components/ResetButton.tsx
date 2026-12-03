"use client"

import './ResetButton.sass'
import useModules from '@/hooks/useModules'
import Image from 'next/image'

type Props = {}

function ResetButton({}: Props) {
  const {reset} = useModules()
  return <>
    <button type="button" onClick={reset} className="ResetButton">
      <span className="ResetButton_icon">
        <Image className="ResetButton_img" src="/assets/images/ico_reset.svg" alt="" width={16} height={16} unoptimized />
      </span>
      <span className="ResetButton_label">Reset loadout</span>
    </button>
  </>
}

export default ResetButton
