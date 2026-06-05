import { useDroppable } from '@dnd-kit/core';
import {
    SortableContext,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import ReqDashCard from './reqDashCard';
import { ReqDashItem } from '../../Types/ReqDashItem';

type Props = {
    columnId: number;
    title: string;
    items: ReqDashItem[];
    totalCount: number;
    cardDndId: (id: number) => string;
    onRequestClick: (requestId: number) => void;
};

export default function ReqDashColumn({
    columnId,
    title,
    items,
    totalCount,
    cardDndId,
    onRequestClick,
}: Props) {
    const { setNodeRef } = useDroppable({ id: `col-${columnId}` });

    return (
        <section
            ref={setNodeRef}
            className="flex min-h-full flex-none flex-col w-[clamp(13.5rem,22vw,20rem)] rounded-[1.75rem] bg-[#F9FAFB] p-4 shadow-sm sm:w-[clamp(14.5rem,21vw,20.5rem)] md:w-[clamp(15.5rem,20vw,21rem)] lg:w-[clamp(16rem,19vw,21.5rem)]"
        >
            <div className="mb-4 flex items-center justify-between px-1">
                <h3 className="text-l font-bold text-[#111827]">{title}</h3>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-500">
                    {totalCount}
                </span>
            </div>

            <SortableContext
                items={items.map((item) => cardDndId(item.id))}
                strategy={verticalListSortingStrategy}
            >
                <div className="min-h-[20rem] space-y-4">
                    {items.map((item) => (
                        <ReqDashCard
                            key={item.id}
                            request={item}
                            dndId={cardDndId(item.id)}
                            onRequestClick={onRequestClick}
                        />
                    ))}
                </div>
            </SortableContext>
        </section>
    );
}
