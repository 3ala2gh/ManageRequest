import { useState } from 'react';

export function UseTest() {
    const [count, setCount] = useState<number>(0);

    return { count, setCount };
}
