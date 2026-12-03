import UiText from './UiText';
import { Icon } from './Icon';

/** Kontrol dan petunjuk yang sama untuk seluruh latihan ucapan. */
export default function MicrophoneControl({ listening, disabled, onToggle, instruction = 'دَوْرُكَ! أَعِدِ الْجُمْلَةَ' }: {
  listening: boolean; disabled: boolean; onToggle: () => void; instruction?: string;
}) {
  return <><button data-tour="q-mic" type="button" className={`microphone-button ${listening ? 'listening' : ''}`} disabled={disabled}
    onClick={onToggle} aria-label={listening ? 'إِيقَافُ التَّسْجِيلِ' : 'ابْدَأِ التَّسْجِيلَ'} aria-pressed={listening}><Icon name="mic" /></button>
    <span className="small-label"><UiText text={listening ? "أَسْتَمِعُ إِلَيْكَ…" : instruction} /></span></>;
}
