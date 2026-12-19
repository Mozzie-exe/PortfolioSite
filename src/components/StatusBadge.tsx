import React from 'react';
import { GameStatus } from '../types';

const CLASS: Record<GameStatus, string> = {
  'Released': 'status-released',
  'Playable Demo': 'status-demo',
  'Early Access': 'status-early',
  'In Development': 'status-dev',
  'Prototype': 'status-proto'
};

export const StatusBadge: React.FC<{ status: GameStatus; className?: string }> = ({ status, className = '' }) => (
  <span className={`status ${CLASS[status] ?? 'status-proto'} ${className}`}>{status}</span>
);
