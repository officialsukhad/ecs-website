import { cleanup } from '@testing-library/react';
import { MotionGlobalConfig } from 'motion/react';
import { afterEach } from 'vitest';

// Animations are covered by the browser tests. Here they only get in the way.
MotionGlobalConfig.skipAnimations = true;

afterEach(cleanup);
