// Extracts the database constraint name from Sequelize / PostgreSQL errors.
function constraintOf(err) {
  if (!err) return null;
  if (err.original && err.original.constraint) return err.original.constraint;
  if (err.parent && err.parent.constraint) return err.parent.constraint;
  if (err.fields && typeof err.fields.constraint === 'string') return err.fields.constraint;
  return null;
}

module.exports = { constraintOf };
