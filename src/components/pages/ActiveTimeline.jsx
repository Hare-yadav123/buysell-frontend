import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import Timeline from '@mui/lab/Timeline';
import TimelineItem, { timelineItemClasses } from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';

const activities = [
  { id: 1, time: '11:05 AM', message: 'Bought 0.05 BTC at $64,230', type: 'success' },
  { id: 2, time: '11:04 AM', message: 'MACD Crossover signal generated (BTC/USDT)', type: 'info' },
  { id: 3, time: '10:50 AM', message: 'API Rate limit approaching (Binance)', type: 'warning' },
  { id: 4, time: '10:15 AM', message: 'Stopped Out on SOL/USDT (-$42)', type: 'error' },
  { id: 5, time: '09:00 AM', message: 'Bot initialized and synced with exchange', type: 'primary' },
];

const ActivityTimeline = () => {
  return (
    <Card elevation={2} sx={{ borderRadius: 2 }}>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
          Bot Activity Log
        </Typography>
        
        {/* sx={{ ... }} fixes the default Timeline padding behavior in MUI */}
        <Timeline 
          sx={{
            [`& .${timelineItemClasses.root}:before`]: {
              flex: 0,
              padding: 0,
            },
            p: 0, m: 0
          }}
        >
          {activities.map((activity, index) => (
            <TimelineItem key={activity.id}>
              <TimelineSeparator>
                <TimelineDot color={activity.type} variant={index === 0 ? "filled" : "outlined"} />
                {index !== activities.length - 1 && <TimelineConnector />}
              </TimelineSeparator>
              <TimelineContent sx={{ py: '12px', px: 2 }}>
                <Typography variant="body1" component="span" sx={{ fontWeight: index === 0 ? 'bold' : 'normal' }}>
                  {activity.message}
                </Typography>
                <Typography variant="caption" display="block" color="text.secondary">
                  {activity.time}
                </Typography>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      </CardContent>
    </Card>
  );
};

export default ActivityTimeline;