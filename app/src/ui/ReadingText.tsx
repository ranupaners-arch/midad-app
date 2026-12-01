import type { Localized, ReadingContent } from '../domain/types';
import { l } from '../domain/content';
import { Text, Tr } from './Common';
import './readingText.css';

/** Passage identity stays separate from spoken sentences, preserving audio indexes. */
export default function ReadingText({ reading, content, activeIndex, clipCount, showTranslation }: {
  reading: Localized; content?: ReadingContent; activeIndex: number; clipCount: number; showTranslation: boolean;
}) {
  if (!content) return <><p lang="ar">{reading.ar.split('\n').map((line, index, all) =>
    <span key={index} className={`reading-line ${activeIndex >= 0 && index === all.length - clipCount + activeIndex ? 'reading-line-active' : ''}`}>{line}{index < all.length - 1 ? '\n' : ''}</span>)}</p>{showTranslation && <Tr text={reading} />}</>;

  const message = content.kind === 'message';
  return <div className={`reading-text reading-text-${content.kind}`}>
    <dl className="reading-people">
      <div><dt><Text text={message ? l('مِنْ', 'Dari', 'From') : l('الْمُتَحَدِّثُ', 'Pembicara', 'Speaker')} /></dt>
        <dd><b lang="ar">{content.speaker.ar}</b>{showTranslation && <Tr text={content.speaker} small />}</dd></div>
      {message && content.recipient && <div><dt><Text text={l('إِلَى', 'Untuk', 'To')} /></dt>
        <dd><b lang="ar">{content.recipient.ar}</b>{showTranslation && <Tr text={content.recipient} small />}</dd></div>}
    </dl>
    <div className="reading-sentences">{content.lines.map((line, index) => <div key={index}
      className={`reading-line ${activeIndex === index ? 'reading-line-active' : ''}`} aria-current={activeIndex === index ? 'true' : undefined}>
      <p lang="ar"><strong className="reading-speaker">{content.speaker.ar}: </strong>{line.ar}</p>{showTranslation && <Tr text={{ ...line, id: `${content.speaker.id}: ${line.id}`, en: `${content.speaker.en}: ${line.en}` }} />}
    </div>)}</div>
  </div>;
}
