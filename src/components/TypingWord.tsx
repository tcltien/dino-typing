type Props = {
  word: string;
  input: string;
  cleared?: boolean;
};

export default function TypingWord({ word, input, cleared = false }: Props) {
  return (
    <div className={`typing-panel ${cleared ? 'typing-panel-cleared' : ''}`}>
      <div className="label">Current word</div>
      <div className="word-display" aria-label="current word">
        {word.split('').map((char, index) => {
          const className = cleared || index < input.length ? 'typed' : index === input.length ? 'current' : 'pending';
          return <span key={`${char}-${index}`} className={className}>{char}</span>;
        })}
      </div>
    </div>
  );
}
