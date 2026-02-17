export default function ItemTable({ items, onRowClick, onDelete }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Code</th>
          <th>Name</th>
          <th>Available</th>
          <th>Required</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {items.map(item => (
          <tr key={item.code || item.id}>
            <td onClick={() => onRowClick(item)} style={{width:120}}>{item.code}</td>
            <td onClick={() => onRowClick(item)}>{item.name}</td>
            <td onClick={() => onRowClick(item)}>{item.available}</td>
            <td onClick={() => onRowClick(item)}>{item.required}</td>
            <td>
              <button className="dispatch" onClick={() => onRowClick(item)}>Details</button>
              <button className="delete" onClick={() => { if(window.confirm('Delete this product?')) onDelete(item.code); }} style={{marginLeft:8}}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
