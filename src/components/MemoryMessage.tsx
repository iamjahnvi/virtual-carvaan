import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

type Props = {
  message: string | null;
  onAsk: () => void;
};

/** "GIVE ME A MEMORY" button + soft animated message reveal. */
export default function MemoryMessage({ message, onAsk }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setVisible(false);
      const t = setTimeout(() => setVisible(true), 30);
      return () => clearTimeout(t);
    } else {
      setVisible(false);
    }
  }, [message]);

  return (
    <div className="memory">
      <button className="memory-btn" onClick={onAsk}>
        <Sparkles size={15} />
        GIVE ME A MEMORY
      </button>
      <div className={`memory-text-wrap ${visible ? "show" : ""}`}>
        {message && <p className="memory-text" key={message}>{message}</p>}
      </div>
    </div>
  );
}
