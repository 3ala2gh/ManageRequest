export default function RolesUI(roleName?: string) {
    switch ((roleName ?? '').toUpperCase()) {
        case 'SUPER_ADMIN':
            return {
                wrapper: 'bg-green-50 text-green-700',
                dot: 'bg-green-500',
            };
        case 'CLIENT':
            return {
                wrapper: 'bg-blue-50 text-blue-700',
                dot: 'bg-blue-500',
            };
        case 'QA':
            return {
                wrapper: 'bg-amber-50 text-amber-700',
                dot: 'bg-amber-500',
            };
        case 'BA':
            return {
                wrapper: 'bg-purple-50 text-purple-700',
                dot: 'bg-purple-500',
            };
        case 'DEVELOPER':
        case 'developer':
            return {
                wrapper: 'bg-indigo-50 text-indigo-700',
                dot: 'bg-indigo-500',
            };
        default:
            return {
                wrapper: 'bg-slate-100 text-slate-600',
                dot: 'bg-slate-400',
            };
    }
}
