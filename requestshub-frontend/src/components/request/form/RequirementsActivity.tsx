import { useState } from 'react';
import { ArrowRight, Clock, MessageSquare } from 'lucide-react';
import { Mention, MentionsInput } from 'react-mentions';
import type {
    MentionItem,
    OnChangeHandlerFunc,
    SuggestionDataItem,
} from 'react-mentions';
import { RequestDetails } from '../../../Types/RequestDetails';
import { useAddRequestNote } from '../../../Hooks/Request/useAddRequestNote';
import { useGetTeamUsers } from '../../../Hooks/Teams/useGetTeamUsers';
import { useUser } from '../../../context/GetMeContext';
import {
    formatRoleName,
    formatTimelineDate,
} from '../../../Hooks/Request/Format';
import { statusColor } from '../../ui/RequestTagsColor';
import { buildTimelineItems } from './activity/buildTimelineItems';

type Props = {
    request: RequestDetails;
};

export default function RequirementsActivity({ request }: Props) {
    const [noteMarkup, setNoteMarkup] = useState('');
    const [notePlainText, setNotePlainText] = useState('');
    const [mentionedUserIds, setMentionedUserIds] = useState<number[]>([]);
    const { mutate: addNote, isPending: isAddingNote } = useAddRequestNote();
    const { user: currentUser } = useUser();
    const { data: teamUsers = [] } = useGetTeamUsers(
        request.client.teamId ?? undefined,
    );

    const timelineItems = buildTimelineItems(request);
    const trimmedNote = notePlainText.trim();
    const fallbackTeamUsers = request.client.team?.users ?? [];
    const usersForMentions = (
        teamUsers.length > 0 ? teamUsers : fallbackTeamUsers
    ).filter(
        (user) =>
            user.id !== request.client.user.id && user.id !== currentUser?.id,
    );

    const mentionSuggestions: SuggestionDataItem[] = usersForMentions.map(
        (user) => ({
            id: String(user.id),
            display: user.name,
        }),
    );
    const selectedMentionUsers = usersForMentions.filter((user) =>
        mentionedUserIds.includes(user.id),
    );
    const handleNoteChange: OnChangeHandlerFunc = (
        _event,
        newValue,
        newPlainTextValue,
        mentions,
    ) => {
        setNoteMarkup(newValue);
        setNotePlainText(newPlainTextValue);
        setMentionedUserIds(
            Array.from(
                new Set(
                    mentions
                        .map((mention: MentionItem) => Number(mention.id))
                        .filter((id: number) => Number.isInteger(id) && id > 0),
                ),
            ),
        );
    };

    const handleAddNote = () => {
        if (!trimmedNote) return;

        addNote(
            {
                requestId: request.id,
                note: trimmedNote,
                mentionedUserIds,
            },
            {
                onSuccess: () => {
                    setNoteMarkup('');
                    setNotePlainText('');
                    setMentionedUserIds([]);
                },
            },
        );
    };

    return (
        <div className="space-y-6">
            <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 p-5 shadow-sm">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-700">
                    <MessageSquare className="h-4 w-4 text-violet-600" />
                    Add Note or Comment
                </h4>
                <p className="mb-2 text-xs text-gray-500 text-left p-1">
                    Type{' '}
                    <span className="font-semibold text-violet-700">@</span> to
                    mention a team member.
                </p>
                <MentionsInput
                    value={noteMarkup}
                    onChange={handleNoteChange}
                    placeholder="Add a note"
                    className="w-full"
                    maxLength={1000}
                    style={{
                        control: {
                            backgroundColor: '#fff',
                            border: '1px solid #ddd6fe',
                            borderRadius: '0.9rem',
                            fontSize: 14,
                            padding: '14px 16px',
                            minHeight: 96,
                        },
                        highlighter: {
                            padding: '8px 0 0 8px',
                        },
                        input: {
                            margin: 0,
                            outline: 'none',
                            border: 0,
                            padding: '8px 0 0 8px',
                            lineHeight: 1.45,
                        },
                        suggestions: {
                            list: {
                                backgroundColor: '#fff',
                                border: '1px solid #ddd6fe',
                                borderRadius: '0.75rem',
                                boxShadow:
                                    '0 12px 24px rgba(91, 33, 182, 0.14)',
                                maxHeight: 180,
                                overflowY: 'auto',
                            },
                            item: {
                                padding: '10px 12px',
                                fontSize: 13,
                                borderBottom: '1px solid #f5f3ff',
                                '&focused': {
                                    backgroundColor: '#f5f3ff',
                                },
                            },
                        },
                    }}
                >
                    <Mention
                        trigger="@"
                        data={mentionSuggestions}
                        displayTransform={(_id, display) => `@${display}`}
                        appendSpaceOnAdd
                    />
                </MentionsInput>
                <div className="mt-3 min-h-6">
                    {selectedMentionUsers.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                            {selectedMentionUsers.map((user) => (
                                <span
                                    key={user.id}
                                    className="inline-flex items-center rounded-full border border-violet-200 bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-800"
                                >
                                    @{user.name}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
                <div className="mt-3 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setNoteMarkup('');
                            setNotePlainText('');
                            setMentionedUserIds([]);
                        }}
                        disabled={!notePlainText || isAddingNote}
                        className="px-4 py-2 font-medium text-gray-600 hover:text-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Clear
                    </button>
                    <button
                        type="button"
                        onClick={handleAddNote}
                        disabled={!trimmedNote || isAddingNote}
                        className="rounded-lg bg-violet-600 px-4 py-2 font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                        {isAddingNote ? 'Adding...' : 'Add Note'}
                    </button>
                </div>
            </div>

            <div>
                <h4 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-gray-700">
                    <Clock className="h-4 w-4" />
                    Activity Timeline
                </h4>

                {timelineItems.length > 0 ? (
                    <div className="relative">
                        <div className="absolute bottom-0 left-6 top-0 w-0.5 bg-gray-200" />
                        <div className="space-y-6">
                            {timelineItems.map((item) => {
                                return (
                                    <div
                                        key={item.id}
                                        className="relative pl-14"
                                    >
                                        <div
                                            className={`absolute left-4 top-2 flex h-5 w-5 items-center justify-center rounded-full border-4 border-white shadow ${
                                                item.type === 'note'
                                                    ? 'bg-purple-500'
                                                    : 'bg-blue-500'
                                            }`}
                                        >
                                            {item.type === 'note' && (
                                                <MessageSquare className="h-3 w-3 text-white" />
                                            )}
                                        </div>

                                        {item.type === 'note' ? (
                                            <div className="rounded-lg border border-purple-200 bg-purple-50 p-4 shadow-sm text-left">
                                                <div className="mb-2 flex items-center justify-between gap-4">
                                                    <div className="flex items-center gap-2">
                                                        <MessageSquare className="h-4 w-4 text-purple-600" />
                                                        <span className="text-sm font-semibold text-purple-900">
                                                            Note added
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {formatTimelineDate(
                                                            item.createdAt,
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="mb-2 text-sm text-gray-600 text-left">
                                                    Note by{' '}
                                                    {formatRoleName(
                                                        item.actorRole,
                                                    )}
                                                    :{' '}
                                                    <span className="font-semibold text-gray-900">
                                                        {item.actorName}
                                                    </span>
                                                </div>
                                                <div className="mt-2 rounded-md border border-purple-200 bg-white p-3">
                                                    <p className="text-sm text-gray-800">
                                                        {item.note}
                                                    </p>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                                                <div className="mb-2 flex items-center justify-between gap-4">
                                                    <div className="flex items-center gap-2">
                                                        {item.fromStatus && (
                                                            <>
                                                                <span
                                                                    className={`rounded px-2 py-1 text-xs font-semibold ${
                                                                        statusColor(
                                                                            item
                                                                                .fromStatus
                                                                                .name,
                                                                        )
                                                                            .wrapper
                                                                    }`}
                                                                >
                                                                    {
                                                                        item
                                                                            .fromStatus
                                                                            .name
                                                                    }
                                                                </span>
                                                                <ArrowRight className="h-4 w-4 text-gray-400" />
                                                            </>
                                                        )}
                                                        <span
                                                            className={`rounded px-2 py-1 text-xs font-semibold ${
                                                                statusColor(
                                                                    item
                                                                        .toStatus
                                                                        .name,
                                                                ).wrapper
                                                            }`}
                                                        >
                                                            {item.toStatus.name}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {formatTimelineDate(
                                                            item.createdAt,
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="mb-2 text-sm text-gray-600 text-left">
                                                    Changed by {item.actorRole}:{' '}
                                                    <span className="font-semibold text-gray-900">
                                                        {item.actorName}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <span className="text-sm text-gray-500">
                        No activity yet.
                    </span>
                )}
            </div>
        </div>
    );
}
