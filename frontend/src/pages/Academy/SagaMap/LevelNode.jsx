import { Check, Lock, Play, Sparkles, Star } from 'lucide-react'

/**
 * Interactive level node along the winding progression map.
 * Visual states: completed, current, unlocked, locked, and bonus milestone.
 */
export default function LevelNode({
  lessonId,
  levelNumber,
  isCompleted,
  isCurrent,
  isUnlocked,
  isBonus,
  horizontalOffsetPct,
  onSelect,
  registerRef,
}) {
  const stateClass = isCompleted
    ? 'node-completed'
    : isCurrent
      ? 'node-current'
      : isUnlocked
        ? 'node-unlocked'
        : 'node-locked'

  return (
    <div
      className="saga-node-row"
      style={{ '--offset-x': `${horizontalOffsetPct}%` }}
    >
      <div className="saga-node-anchor">
        {isCurrent && (
          <span className="saga-current-pill">
            <Sparkles size={12} /> {isCompleted ? 'CONTINUE' : 'START'}
          </span>
        )}

        <button
          ref={(el) => registerRef(lessonId, el)}
          type="button"
          className={`saga-node ${stateClass} ${isBonus ? 'node-bonus' : ''}`}
          onClick={() => onSelect(lessonId, { isUnlocked, isCompleted, levelNumber })}
          aria-label={`Level ${levelNumber}${isBonus ? ' Milestone' : ''}${
            isCompleted ? ' (Completed)' : isCurrent ? ' (Current)' : !isUnlocked ? ' (Locked)' : ''
          }`}
        >
          {isCompleted ? (
            <Check size={24} />
          ) : isBonus && isUnlocked ? (
            <Star size={24} />
          ) : isUnlocked ? (
            <Play size={22} />
          ) : (
            <Lock size={20} />
          )}
          <span className="saga-node-num">{levelNumber}</span>
        </button>

        {isBonus && <span className="saga-bonus-tag">Milestone</span>}
      </div>
    </div>
  )
}
