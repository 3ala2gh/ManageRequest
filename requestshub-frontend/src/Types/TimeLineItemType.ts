export type TimelineItem =
    | {
          type: 'status';
          id: string;
          createdAt: string;
          fromStatus: { id: number; name: string } | null;
          toStatus: { id: number; name: string };
          actorName: string;
          actorRole: string;
      }
    | {
          type: 'note';
          id: string;
          createdAt: string;
          note: string;
          actorName: string;
          actorRole: string;
      };