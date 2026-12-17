import { q } from '../../../lib/db';
import { requireUser } from '../../../lib/auth';
import Flash from '../../../components/Flash';
import { addUser, deleteUser } from '../actions';

export const metadata = { title: 'Team members' };

export default async function Team({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const me = await requireUser(['admin']);
  const sp = await searchParams;
  const users = await q<any>("SELECT id, name, email, role FROM users WHERE role IN ('admin','staff') ORDER BY role, name");
  return (
    <>
      <h1 style={{ fontSize: 28, marginBottom: 18 }}>Team members</h1>
      <Flash ok={sp.ok} err={sp.err} />
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div className="card" style={{ flex: '2 1 480px' }}>
          <table className="t">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>{u.name}</td><td>{u.email}</td><td>{u.role === 'admin' ? 'Admin' : 'Staff (sales / SEO)'}</td>
                  <td className="r">{u.id !== me.id && <form action={deleteUser}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="back" value="/admin/team" /><button className="small" style={{ background: 'none', border: 0, color: 'var(--bad)', cursor: 'pointer' }}>Remove</button></form>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <form action={addUser} className="card" style={{ flex: '1 1 300px', display: 'grid', gap: 12 }}>
          <b style={{ fontSize: 18 }}>Add team member</b>
          <label className="field">Name<input className="input" name="name" required maxLength={80} /></label>
          <label className="field">Email<input className="input" type="email" name="email" required maxLength={120} /></label>
          <label className="field">Temporary password<input className="input" name="password" required minLength={8} autoComplete="new-password" /></label>
          <label className="field">Role
            <select className="input" name="role" defaultValue="staff"><option value="staff">Staff (sales / SEO)</option><option value="admin">Admin</option></select>
          </label>
          <button className="btn btn-red" type="submit">Add member</button>
          <p className="muted small" style={{ margin: 0 }}>Staff can run the analyzer, manage clients and upload reports. Admins can also manage the team and delete clients.</p>
        </form>
      </div>
    </>
  );
}
