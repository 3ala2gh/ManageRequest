import { ActiveFilterChip } from '../Types/ActiveFilterChip';
import { ActiveFilterItem } from '../Types/Filters/ActiveFilterFieldType';

export function buildActiveFilterChips(
    items: ActiveFilterItem[],
): ActiveFilterChip[] {
    return items.flatMap((item) =>
        item.isActive
            ? [
                  {
                      key: item.key,
                      label: item.label,
                      onClear: item.onClear,
                      leadingVisual: item.leadingVisual,
                  },
              ]
            : [],
    );
}
