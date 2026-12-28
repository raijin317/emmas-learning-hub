import { Art } from '../art/index.js';
import { Svg } from '../Svg.tsx';

interface Action { label: string; run: () => void }
/** A full page with one line from the guide: loading, no network, nothing here yet. While loading, the way back shows up only when it takes long. */
export function Waiting({ line, alert = false, action, back }: { line: string; alert?: boolean; action?: Action; back?: Action }) {
  return (
    <div className="kid gate tone-sky"><Svg draw={Art.sky()} /><Svg draw={Art.meadow()} />
      <main><Svg draw={Art.mascot(150)} /><p className="bubble" role={alert ? 'alert' : 'status'}>{line}</p>
        {action && <button className="toy sun big" type="button" onClick={action.run}>{action.label}</button>}{back && <button className={`toy white ${alert || action ? '' : 'late'}`} type="button" onClick={back.run}>{back.label}</button>}</main>
    </div>
  );
}
