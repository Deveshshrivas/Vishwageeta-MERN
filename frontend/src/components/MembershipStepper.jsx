import { FaCheck } from 'react-icons/fa';
import './MembershipStepper.scss';

const STEPS = [
    { n: 1, label: 'Plan Selection' },
    { n: 2, label: 'Profile Form' },
    { n: 3, label: 'Review & Summary' },
    { n: 4, label: 'Access Features' },
];

export default function MembershipStepper({ current }) {
    return (
        <div className="ms-stepper">
            {STEPS.map((s, i) => {
                const done = s.n < current;
                const active = s.n === current;
                return (
                    <div key={s.n} className="ms-step-wrap">
                        <div className={`ms-step ${done ? 'done' : active ? 'active' : ''}`}>
                            <div className="ms-circle">
                                {done ? <FaCheck size={11} /> : s.n}
                            </div>
                            <div className="ms-label">{s.label}</div>
                        </div>
                        {i < STEPS.length - 1 && (
                            <div className={`ms-connector ${done ? 'done' : ''}`} />
                        )}
                    </div>
                );
            })}
        </div>
    );
}
