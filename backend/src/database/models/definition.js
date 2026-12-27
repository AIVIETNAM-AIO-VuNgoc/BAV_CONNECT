import { DataTypes, literal } from 'sequelize';
export function column(
  field,
  type,
  { required = false, unique, defaulted, references, values } = {},
) {
  return {
    field,
    type,
    allowNull: !required,
    ...(unique ? { unique: true } : {}),
    ...(defaulted ? { defaultValue: literal('DEFAULT') } : {}),
    ...(references ? { references: { model: references, key: 'id' } } : {}),
    ...(values ? { validate: { isIn: [values] } } : {}),
  };
}
export function initModel(database, { name, tableName, attributes, uniqueKeys = [] }) {
  return database.define(
    name,
    {
      id: {
        ...column('id', DataTypes.UUID, { required: true, defaulted: true }),
        primaryKey: true,
      },
      ...attributes(),
      createdAt: column('created_at', DataTypes.DATE, { required: true, defaulted: true }),
      updatedAt: column('updated_at', DataTypes.DATE, { required: true, defaulted: true }),
    },
    {
      tableName,
      underscored: true,
      timestamps: true,
      indexes: uniqueKeys.map((fields) => ({ unique: true, fields })),
    },
  );
}
