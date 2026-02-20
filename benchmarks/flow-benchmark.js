import { applyFlow } from '../lib/flow-engine.js';
import { composeDocument } from '../lib/document-engine.js';

function createLargeDocument(blockCount) {
    const baseDoc = composeDocument({
        clientName: 'Test Client',
        projectTitle: 'Benchmark Project',
        scopeOfWork: 'Item 1\nItem 2',
        pricing: '$1000'
    });

    // Duplicate blocks to reach desired count
    const baseBlocks = baseDoc.blocks;
    const manyBlocks = [];
    while (manyBlocks.length < blockCount) {
        manyBlocks.push(...baseBlocks);
    }

    return {
        ...baseDoc,
        blocks: manyBlocks.slice(0, blockCount)
    };
}

function runBenchmark() {
    const BLOCK_COUNT = 10000;
    const ITERATIONS = 100;

    console.log(`Generating document with ${BLOCK_COUNT} blocks...`);
    const doc = createLargeDocument(BLOCK_COUNT);

    console.log(`Running benchmark (${ITERATIONS} iterations)...`);
    const start = performance.now();
    for (let i = 0; i < ITERATIONS; i++) {
        applyFlow(doc);
    }
    const end = performance.now();

    const totalTime = end - start;
    const avgTime = totalTime / ITERATIONS;

    console.log(`Total time for ${ITERATIONS} iterations: ${totalTime.toFixed(2)}ms`);
    console.log(`Average time per iteration: ${avgTime.toFixed(2)}ms`);
}

runBenchmark();
