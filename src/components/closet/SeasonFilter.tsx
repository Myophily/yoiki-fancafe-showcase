
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { SEASON_DISPLAY_DATA } from '@/lib/seasons';

interface SeasonFilterProps {
  selectedSeasons: string[];
  onSeasonChange: (seasons: string[]) => void;
}

const SeasonFilter = ({ selectedSeasons, onSeasonChange }: SeasonFilterProps) => {
  const seasons = SEASON_DISPLAY_DATA.map(season => ({
    name: season.korean,
    emoji: season.emoji
  }));

  const toggleSeason = (season: string) => {
    if (selectedSeasons.includes(season)) {
      onSeasonChange(selectedSeasons.filter(s => s !== season));
    } else {
      onSeasonChange([...selectedSeasons, season]);
    }
  };

  const clearAllSeasons = () => {
    onSeasonChange([]);
  };

  return (
    <div className="mb-6">
      <h3 className="text-sm font-medium text-foreground mb-3">계절별 필터</h3>
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <Button
          variant={selectedSeasons.length === 0 ? "default" : "outline"}
          size="sm"
          onClick={clearAllSeasons}
          className={`rounded-full flex-shrink-0 ${
            selectedSeasons.length === 0
              ? 'bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white'
              : 'border-peach-200 text-peach-600 hover:bg-peach-50'
          }`}
        >
          전체
        </Button>
        {seasons.map((season) => (
          <Button
            key={season.name}
            variant={selectedSeasons.includes(season.name) ? "default" : "outline"}
            size="sm"
            onClick={() => toggleSeason(season.name)}
            className={`rounded-full flex-shrink-0 ${
              selectedSeasons.includes(season.name)
                ? 'bg-gradient-to-r from-peach-400 to-rose-400 hover:from-peach-500 hover:to-rose-500 text-white'
                : 'border-peach-200 text-peach-600 hover:bg-peach-50'
            }`}
          >
            <span className="mr-1">{season.emoji}</span>
            {season.name}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default SeasonFilter;
