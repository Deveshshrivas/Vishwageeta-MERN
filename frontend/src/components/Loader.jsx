import { Spinner } from "react-bootstrap";

const Loader = ({
  variant = "primary",
  size = "md",
  fullscreen = false,
  text = "Loading...",
}) => {
  const spinnerSize = size === "sm" ? "sm" : undefined;

  const content = (
    <div className="d-flex flex-column align-items-center justify-content-center">
      <Spinner
        animation="border"
        variant={variant}
        size={spinnerSize}
        role="status"
      />
      {text && <div className="mt-2">{text}</div>}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="position-fixed top-0 start-0 w-100 vh-100 d-flex align-items-center justify-content-center bg-white">
        {content}
      </div>
    );
  }

  return content;
};

export default Loader;
