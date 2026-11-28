import PropTypes from 'prop-types';
import styles from './FormField.module.css';

/**
 * Shared scaffolding for every booking-form control.
 *
 * It wires up the accessibility plumbing once so individual fields cannot
 * forget it:
 * - `<label htmlFor>` is always associated with the control
 * - required fields expose `required` + `aria-required`
 * - errors are announced through `aria-describedby` + `aria-invalid`
 */
function FieldShell({ id, label, error, hint, required, children }) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  const control = children({ describedBy, errorId, hintId, hasError: Boolean(error) });

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
        {required ? (
          <span className={styles.required} aria-hidden="true">
            {' '}
            *
          </span>
        ) : (
          <span className={styles.optional}> (optional)</span>
        )}
      </label>
      {control}
      {hint ? (
        <p className={styles.hint} id={hintId}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className={styles.error} id={errorId}>
          <span aria-hidden="true" className={styles.errorIcon}>
            !
          </span>
          {error}
        </p>
      ) : null}
    </div>
  );
}

FieldShell.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  error: PropTypes.string,
  hint: PropTypes.string,
  required: PropTypes.bool,
  children: PropTypes.func.isRequired,
};

export function TextField({ id, label, error, hint, required = false, ...inputProps }) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required}>
      {({ describedBy, hasError }) => (
        <input
          {...inputProps}
          id={id}
          className={[styles.control, hasError ? styles.controlInvalid : '']
            .filter(Boolean)
            .join(' ')}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          aria-required={required || undefined}
          required={required}
        />
      )}
    </FieldShell>
  );
}

TextField.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  error: PropTypes.string,
  hint: PropTypes.string,
  required: PropTypes.bool,
};

export function TextAreaField({ id, label, error, hint, required = false, ...textareaProps }) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required}>
      {({ describedBy, hasError }) => (
        <textarea
          {...textareaProps}
          id={id}
          className={[styles.control, styles.textarea, hasError ? styles.controlInvalid : '']
            .filter(Boolean)
            .join(' ')}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          aria-required={required || undefined}
          required={required}
        />
      )}
    </FieldShell>
  );
}

TextAreaField.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  error: PropTypes.string,
  hint: PropTypes.string,
  required: PropTypes.bool,
};

export function SelectField({ id, label, error, hint, required = false, children, ...selectProps }) {
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required}>
      {({ describedBy, hasError }) => (
        <select
          {...selectProps}
          id={id}
          className={[styles.control, styles.select, hasError ? styles.controlInvalid : '']
            .filter(Boolean)
            .join(' ')}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          aria-required={required || undefined}
          required={required}
        >
          {children}
        </select>
      )}
    </FieldShell>
  );
}

SelectField.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  error: PropTypes.string,
  hint: PropTypes.string,
  required: PropTypes.bool,
  children: PropTypes.node.isRequired,
};
