type ColourPickerIconProps = {
  colour: string;
}

export default function ColourPickerIcon({ colour }: ColourPickerIconProps) {
  return <div
    className="colour-picker-icon"
    style={{
      background: colour
    }}
  >
    &nbsp;
  </div>
}
