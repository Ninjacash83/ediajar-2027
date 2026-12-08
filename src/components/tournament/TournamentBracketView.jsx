import React from 'react';
import { Play, Clock, Trophy } from 'lucide-react';

const SLOT_HEIGHT = 100;
const MATCH_HEIGHT = 68;
const MATCH_WIDTH = 180;
const CONNECTOR_W = 48;

// Center Y of match at sideRoundIdx (0-based within side), matchIdx (0-based)
const sideMatchCenterY = (sideRoundIdx, matchIdx) =>
  (matchIdx + 0.5) * Math.pow(2, sideRoundIdx) * SLOT_HEIGHT;

function MatchBox({ match, getStudentName, onPlay, isCurrentRound }) {
  if (!match) return (
    <div style={{ width: MATCH_WIDTH, height: MATCH_HEIGHT }}
      className="border border-dashed border-gray-300 rounded-lg flex items-center justify-center text-xs text-gray-400 bg-gray-50">
      Menunggu...
    </div>
  );

  const p1 = getStudentName(match.player1_id);
  const p2 = getStudentName(match.player2_id);
  const isCompleted = match.status === 'completed';
  const isBye = match.player1_id === 'BYE' || match.player2_id === 'BYE';
  const canPlay = isCurrentRound && !isCompleted && !isBye;

  const players = [
    { name: p1, id: match.player1_id, score: match.player1_score },
    { name: p2, id: match.player2_id, score: match.player2_score },
  ];

  return (
    <div style={{ width: MATCH_WIDTH, height: MATCH_HEIGHT }}
      className={`rounded-lg border-2 overflow-hidden shadow-sm flex flex-col ${
        isCompleted ? 'border-green-300 bg-white' :
        canPlay ? 'border-indigo-400 bg-white' :
        'border-gray-200 bg-white'
      }`}>
      {players.map((p, idx) => (
        <div key={idx} className={`flex items-center justify-between px-2 flex-1 text-xs ${
          idx === 0 ? 'border-b border-gray-200' : ''
        } ${isCompleted && match.winner_id === p.id ? 'bg-green-50 font-bold text-green-800' : 'text-gray-700'}`}>
          <span className="truncate flex-1 max-w-[130px]">
            {isCompleted && match.winner_id === p.id && <span className="mr-1">🏆</span>}
            {p.id === 'BYE' ? <span className="italic text-gray-400">BYE</span> : p.name}
          </span>
          {isCompleted && <span className="ml-1 font-bold text-gray-600">{p.score}</span>}
        </div>
      ))}
      {canPlay && (
        <button onClick={() => onPlay(match)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs py-0.5 flex items-center justify-center gap-1 transition-colors"
          style={{ minHeight: 18 }}>
          <Play className="w-3 h-3" /> Mainkan
        </button>
      )}
      {!isCompleted && !canPlay && !isBye && (
        <div className="bg-yellow-50 text-yellow-600 text-xs py-0.5 text-center flex items-center justify-center gap-1" style={{ minHeight: 18 }}>
          <Clock className="w-3 h-3" /> Menunggu
        </div>
      )}
    </div>
  );
}

export default function TournamentBracketView({ matches, tournament, getStudentName, onPlayMatch }) {
  const totalRounds = tournament.total_rounds || 1;
  const currentRound = tournament.current_round || 0;

  if (!matches || matches.length === 0) return null;

  const isCurrentRoundFn = (roundNum) => roundNum === currentRound && tournament.status === 'active';

  const getRoundLabel = (r) => {
    if (r === totalRounds) return 'FINAL';
    if (r === totalRounds - 1) return 'SEMIFINAL';
    if (r === totalRounds - 2) return 'PEREMPAT FINAL';
    return `Babak ${r}`;
  };

  // Build a map of existing matches by round, deduplicate by match_number (keep latest)
  const matchesByRoundMap = {};
  matches.forEach(m => {
    if (!matchesByRoundMap[m.round_number]) matchesByRoundMap[m.round_number] = {};
    const existing = matchesByRoundMap[m.round_number][m.match_number];
    if (!existing || m.updated_date > existing.updated_date) {
      matchesByRoundMap[m.round_number][m.match_number] = m;
    }
  });
  // Convert to sorted arrays
  Object.keys(matchesByRoundMap).forEach(r => {
    matchesByRoundMap[r] = Object.values(matchesByRoundMap[r]).sort((a, b) => a.match_number - b.match_number);
  });

  // First round match count = 2^(totalRounds-1)
  const firstRoundMatchCount = Math.pow(2, totalRounds - 1);

  // Get matches for a given round (1-based), pad with nulls if not yet available
  const getMatchesForRound = (r) => {
    const expected = Math.max(1, firstRoundMatchCount / Math.pow(2, r - 1));
    const actual = matchesByRoundMap[r] || [];
    // Only return as many matches as exist, pad rest with null
    return Array.from({ length: expected }, (_, i) => actual[i] ?? null);
  };

  // Only 1 round = just a final
  if (totalRounds === 1) {
    const finalMatch = getMatchesForRound(1)[0];
    return (
      <div className="flex justify-center p-8">
        <div>
          <div className="text-center mb-3">
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${isCurrentRoundFn(1) ? 'bg-indigo-600 text-white' : 'bg-yellow-400 text-yellow-900'}`}>FINAL</span>
          </div>
          <MatchBox match={finalMatch} getStudentName={getStudentName} onPlay={onPlayMatch} isCurrentRound={isCurrentRoundFn(1)} />
        </div>
      </div>
    );
  }

  // Side rounds = rounds 1..totalRounds-1, final = totalRounds
  const numSideRounds = totalRounds - 1;
  const sideRoundNums = Array.from({ length: numSideRounds }, (_, i) => i + 1);
  const finalRoundNum = totalRounds;
  const finalMatch = getMatchesForRound(finalRoundNum)[0];

  // Split each side round into left/right halves
  // Left = first half (match 1..N/2), Right = second half (match N/2+1..N)
  // Right side is indexed by "rightSi" = distance from outermost right round (0 = outermost)
  // rightSi maps to sideRoundNums[numSideRounds - 1 - rightSi]
  // For each side round, split into left half and right half
  // Expected counts are always based on firstRoundMatchCount (power of 2), never from actual data
  const leftMatches = sideRoundNums.map((r) => {
    const expected = firstRoundMatchCount / Math.pow(2, r - 1);
    const leftCount = Math.ceil(expected / 2);
    const actual = matchesByRoundMap[r] || [];
    const sorted = [...actual].sort((a, b) => a.match_number - b.match_number);
    return Array.from({ length: leftCount }, (_, i) => sorted[i] ?? null);
  });

  // rightMatchesBySi[si] mirrors sideRoundNums[si], rightSi=0 is outermost (most matches)
  const rightMatchesBySi = sideRoundNums.map((r) => {
    const expected = firstRoundMatchCount / Math.pow(2, r - 1);
    const leftCount = Math.ceil(expected / 2);
    const rightCount = expected - leftCount;
    const actual = matchesByRoundMap[r] || [];
    const sorted = [...actual].sort((a, b) => a.match_number - b.match_number);
    return Array.from({ length: rightCount }, (_, i) => sorted[leftCount + i] ?? null);
  });

  const halfHeight = (firstRoundMatchCount / 2) * SLOT_HEIGHT;

  // Left connector: si -> si+1 (two matches merge into one)
  // nextCount = number of matches in next column = half of current column
  const renderLeftConnector = (si) => {
    const nextCount = leftMatches[si].length / 2;
    return (
      <svg width={CONNECTOR_W} height={halfHeight} style={{ flexShrink: 0, overflow: 'visible' }}>
        {Array.from({ length: nextCount }).map((_, nextIdx) => {
          const y1 = sideMatchCenterY(si, nextIdx * 2);
          const y2 = sideMatchCenterY(si, nextIdx * 2 + 1);
          const yMid = (y1 + y2) / 2;
          const xMid = CONNECTOR_W / 2;
          return (
            <g key={nextIdx} stroke="#9ca3af" strokeWidth={1.5} fill="none">
              <line x1={0} y1={y1} x2={xMid} y2={y1} />
              <line x1={0} y1={y2} x2={xMid} y2={y2} />
              <line x1={xMid} y1={y1} x2={xMid} y2={y2} />
              <line x1={xMid} y1={yMid} x2={CONNECTOR_W} y2={yMid} />
            </g>
          );
        })}
      </svg>
    );
  };

  // Horizontal connector to/from final (both sides land at halfHeight/2)
  const renderHorizontalConnector = () => (
    <svg width={CONNECTOR_W} height={halfHeight} style={{ flexShrink: 0, overflow: 'visible' }}>
      <line x1={0} y1={halfHeight / 2} x2={CONNECTOR_W} y2={halfHeight / 2} stroke="#9ca3af" strokeWidth={1.5} />
    </svg>
  );

  // Right connector: called with outerRightSi (the column about to be rendered, more matches)
  // innerRightSi = outerRightSi + 1 (already rendered, fewer matches, closer to final)
  // sideRoundIdx = rightSi (0=outermost)
  const renderRightConnector = (outerRightSi) => {
    const innerRightSi = outerRightSi + 1;
    // innerCount = half of outerRightSi's matches (deterministic)
    const innerCount = rightMatchesBySi[outerRightSi].length / 2;
    return (
      <svg width={CONNECTOR_W} height={halfHeight} style={{ flexShrink: 0, overflow: 'visible' }}>
        {Array.from({ length: innerCount }).map((_, mIdx) => {
          // outer (right, more matches) feeds into inner (left, fewer)
          const y1 = sideMatchCenterY(outerRightSi, mIdx * 2);     // outer match top
          const y2 = sideMatchCenterY(outerRightSi, mIdx * 2 + 1); // outer match bottom
          const yMid = sideMatchCenterY(innerRightSi, mIdx);        // inner match center
          const xMid = CONNECTOR_W / 2;
          return (
            <g key={mIdx} stroke="#9ca3af" strokeWidth={1.5} fill="none">
              <line x1={0} y1={yMid} x2={xMid} y2={yMid} />
              <line x1={xMid} y1={y1} x2={xMid} y2={y2} />
              <line x1={xMid} y1={y1} x2={CONNECTOR_W} y2={y1} />
              <line x1={xMid} y1={y2} x2={CONNECTOR_W} y2={y2} />
            </g>
          );
        })}
      </svg>
    );
  };

  // Right side renders innermost first (near final), outermost last
  // rightSideOrder[0] = numSideRounds-1 (innermost/near final), last = 0 (outermost)
  const rightSideOrder = [...Array(numSideRounds).keys()].reverse();

  return (
    <div className="overflow-x-auto pb-6 pt-2">
      {/* Labels row */}
      <div className="flex items-center mb-3">
        {sideRoundNums.map((roundNum, si) => (
          <React.Fragment key={`ll-${roundNum}`}>
            <div style={{ width: MATCH_WIDTH }} className="flex justify-center">
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                isCurrentRoundFn(roundNum) ? 'bg-indigo-600 text-white' :
                roundNum < currentRound ? 'bg-gray-200 text-gray-500' :
                'bg-gray-100 text-gray-600'
              }`}>{getRoundLabel(roundNum)}</span>
            </div>
            <div style={{ width: CONNECTOR_W }} />
          </React.Fragment>
        ))}
        <div style={{ width: MATCH_WIDTH }} className="flex justify-center">
          <span className={`text-xs font-bold px-3 py-1 rounded-full ${
            isCurrentRoundFn(finalRoundNum) ? 'bg-indigo-600 text-white' : 'bg-yellow-400 text-yellow-900'
          }`}>FINAL</span>
        </div>
        {[...sideRoundNums].reverse().map((roundNum) => (
          <React.Fragment key={`rl-${roundNum}`}>
            <div style={{ width: CONNECTOR_W }} />
            <div style={{ width: MATCH_WIDTH }} className="flex justify-center">
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                isCurrentRoundFn(roundNum) ? 'bg-indigo-600 text-white' :
                roundNum < currentRound ? 'bg-gray-200 text-gray-500' :
                'bg-gray-100 text-gray-600'
              }`}>{getRoundLabel(roundNum)}</span>
            </div>
          </React.Fragment>
        ))}
        {tournament.champion_id && (
          <>
            <div style={{ width: CONNECTOR_W }} />
            <div style={{ width: MATCH_WIDTH }} className="flex justify-center">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-yellow-400 text-yellow-900">🏆 JUARA</span>
            </div>
          </>
        )}
      </div>

      {/* Bracket body */}
      <div style={{ position: 'relative', height: halfHeight, display: 'flex', alignItems: 'flex-start' }}>

        {/* Left side: si=0 (outermost/round1) → si=numSideRounds-1 (near final) */}
        {sideRoundNums.map((roundNum, si) => (
          <React.Fragment key={`lc-${roundNum}`}>
            <div style={{ position: 'relative', width: MATCH_WIDTH, height: halfHeight, flexShrink: 0 }}>
              {leftMatches[si].map((match, mIdx) => (
                <div key={mIdx} style={{ position: 'absolute', top: sideMatchCenterY(si, mIdx) - MATCH_HEIGHT / 2, left: 0 }}>
                  <MatchBox match={match} getStudentName={getStudentName} onPlay={onPlayMatch} isCurrentRound={isCurrentRoundFn(roundNum)} />
                </div>
              ))}
            </div>
            {si < numSideRounds - 1 ? renderLeftConnector(si) : renderHorizontalConnector()}
          </React.Fragment>
        ))}

        {/* Final column (center) */}
        <div style={{ position: 'relative', width: MATCH_WIDTH, height: halfHeight, flexShrink: 0 }}>
          <div style={{ position: 'absolute', top: halfHeight / 2 - MATCH_HEIGHT / 2, left: 0 }}>
            <MatchBox match={finalMatch} getStudentName={getStudentName} onPlay={onPlayMatch} isCurrentRound={isCurrentRoundFn(finalRoundNum)} />
          </div>
        </div>

        {/* Right side: innermost first (near final), outermost last */}
        {/* rightSideOrder goes from numSideRounds-1 (innermost) down to 0 (outermost) */}
        {/* rightSi = index in rightMatchesBySi array (0=outermost, numSideRounds-1=innermost) */}
        {rightSideOrder.map((rightSi) => {
          const roundNum = sideRoundNums[rightSi];
          // sideRoundIdx for Y positioning:
          // rightSi=0 (outermost, most matches) → sideRoundIdx=0 (same spacing as left outermost)
          // rightSi=numSideRounds-1 (innermost) → sideRoundIdx=numSideRounds-1
          const sideRoundIdx = rightSi;
          const isInnermost = rightSi === numSideRounds - 1;
          return (
            <React.Fragment key={`rc-${roundNum}`}>
              {isInnermost ? renderHorizontalConnector() : renderRightConnector(rightSi)}
              <div style={{ position: 'relative', width: MATCH_WIDTH, height: halfHeight, flexShrink: 0 }}>
                {rightMatchesBySi[rightSi].map((match, mIdx) => (
                  <div key={mIdx} style={{ position: 'absolute', top: sideMatchCenterY(sideRoundIdx, mIdx) - MATCH_HEIGHT / 2, left: 0 }}>
                    <MatchBox match={match} getStudentName={getStudentName} onPlay={onPlayMatch} isCurrentRound={isCurrentRoundFn(roundNum)} />
                  </div>
                ))}
              </div>
            </React.Fragment>
          );
        })}

        {/* Champion box */}
        {tournament.champion_id && (
          <>
            <div style={{ width: CONNECTOR_W, flexShrink: 0 }} />
            <div style={{ position: 'relative', width: MATCH_WIDTH, flexShrink: 0, height: halfHeight }}>
              <div style={{ position: 'absolute', top: halfHeight / 2 - 56, left: 0, width: MATCH_WIDTH }}>
                <div className="bg-gradient-to-br from-yellow-400 to-orange-400 rounded-xl p-4 text-center shadow-lg text-white">
                  <Trophy className="w-8 h-8 mx-auto mb-1" />
                  <p className="font-bold text-sm">{getStudentName(tournament.champion_id)}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}