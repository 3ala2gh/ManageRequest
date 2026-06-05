import { useQuery } from '@tanstack/react-query';
import { getRoles } from '../../api/roles/roles';
import { RoleOption } from '../../Types/RoleType';

type UseGetRoleOptions = {
    excludeClient?: boolean;
};

export function UseGetRole(options?: UseGetRoleOptions) {
    const excludeClient = options?.excludeClient ?? true;

    const { data: roleOptions = [] } = useQuery<RoleOption[]>({
        queryKey: ['user-roles', { excludeClient }],
        queryFn: () => getRoles({ excludeClient }),
        retry: false,
    });
    return { roleOptions };
}
