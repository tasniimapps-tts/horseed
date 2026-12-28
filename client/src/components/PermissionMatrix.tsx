import { MODULES, type PermissionAction, type PermissionsMap } from '../config/permissions';

const ACTIONS: PermissionAction[] = ['read', 'create', 'update', 'delete'];

export function PermissionMatrix({
  value,
  onChange,
}: {
  value: PermissionsMap;
  onChange: (next: PermissionsMap) => void;
}) {
  function toggle(module: string, action: PermissionAction) {
    const current = value[module as keyof PermissionsMap] ?? [];
    const next = current.includes(action)
      ? current.filter((a) => a !== action)
      : [...current, action];
    onChange({ ...value, [module]: next });
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-outline-variant">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-primary text-left text-xs font-semibold text-on-primary">
          <tr>
            <th className="px-3 py-2">Section</th>
            {ACTIONS.map((a) => (
              <th key={a} className="px-3 py-2 capitalize">
                {a}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MODULES.map((m) => (
            <tr key={m.key} className="border-t border-outline-variant/60">
              <td className="px-3 py-2 font-medium text-primary">{m.label}</td>
              {ACTIONS.map((action) => (
                <td key={action} className="px-3 py-2 text-center">
                  <input
                    type="checkbox"
                    checked={(value[m.key] ?? []).includes(action)}
                    onChange={() => toggle(m.key, action)}
                    className="h-4 w-4 accent-academy-green"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}