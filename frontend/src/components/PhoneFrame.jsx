import { Outlet } from 'react-router-dom';

export default function PhoneFrame() {
  return (
    <div className="stage">
      <div className="phone">
        <div className="phone__status">
          <span>9:41</span>
          <span>5G ▮▮▮</span>
        </div>
        <div className="phone__body">
          <Outlet />
        </div>
        <div className="phone__home">
          <span />
        </div>
      </div>
    </div>
  );
}