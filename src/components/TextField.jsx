import clsx from "clsx";

const TextField = ({
  placeholder,
  isInvalid,
  errorText = "Can't be empty",
  name,
  required,
  defaultValue,
  onChange,
}) => {
  return (
    <div className="flex min-w-80 flex-1 flex-col">
      <input
        type="text"
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        onChange={onChange}
        className={clsx(
          "w-full rounded-[4px] border py-2 pl-4 text-body-l",
          isInvalid ? "border-red" : "border-medium-grey/25",
        )}
      />
      {isInvalid && <span className="pt-1 text-body-m text-red">{errorText}</span>}
    </div>
  );
};

export default TextField;
