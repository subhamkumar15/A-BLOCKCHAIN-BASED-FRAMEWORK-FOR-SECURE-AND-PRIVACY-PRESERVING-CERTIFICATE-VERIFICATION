import { ethers } from 'ethers';

/**
 * Combines two 32-byte hashes in lexicographical order and keccak256 hashes them.
 * Exactly matches CertiChain.sol's internal verifyMerkleProof function!
 */
export const hashPair = (a, b) => {
  const bufA = Buffer.from(a.replace(/^0x/, ''), 'hex');
  const bufB = Buffer.from(b.replace(/^0x/, ''), 'hex');

  if (bufA.compare(bufB) <= 0) {
    return ethers.solidityPackedKeccak256(['bytes32', 'bytes32'], [a, b]);
  } else {
    return ethers.solidityPackedKeccak256(['bytes32', 'bytes32'], [b, a]);
  }
};

/**
 * Builds a Merkle Tree from an array of hexadecimal leaf hashes.
 */
export class MerkleTree {
  constructor(leaves) {
    if (!leaves || leaves.length === 0) {
      throw new Error('Leaves cannot be empty');
    }
    // Normalize to 0x-prefixed 32-byte hex strings
    this.leaves = leaves.map((leaf) => {
      let h = leaf.trim();
      if (!h.startsWith('0x')) h = '0x' + h;
      return ethers.zeroPadValue(ethers.getBytes(h), 32);
    });

    this.layers = [this.leaves];
    this.buildTree();
  }

  buildTree() {
    let currentLayer = this.layers[0];
    while (currentLayer.length > 1) {
      const nextLayer = [];
      for (let i = 0; i < currentLayer.length; i += 2) {
        if (i + 1 < currentLayer.length) {
          nextLayer.push(hashPair(currentLayer[i], currentLayer[i + 1]));
        } else {
          // Odd leaf: pair with itself
          nextLayer.push(hashPair(currentLayer[i], currentLayer[i]));
        }
      }
      this.layers.push(nextLayer);
      currentLayer = nextLayer;
    }
  }

  getRoot() {
    return this.layers[this.layers.length - 1][0];
  }

  getProof(leafIndex) {
    if (leafIndex < 0 || leafIndex >= this.leaves.length) {
      throw new Error('Invalid leaf index');
    }
    const proof = [];
    let currentIndex = leafIndex;

    for (let layerIndex = 0; layerIndex < this.layers.length - 1; layerIndex++) {
      const layer = this.layers[layerIndex];
      const isRightNode = currentIndex % 2 === 1;
      const pairIndex = isRightNode ? currentIndex - 1 : currentIndex + 1;

      if (pairIndex < layer.length) {
        proof.push(layer[pairIndex]);
      } else {
        proof.push(layer[currentIndex]);
      }

      currentIndex = Math.floor(currentIndex / 2);
    }
    return proof;
  }

  static verifyProof(root, leaf, proof) {
    let computedHash = leaf;
    for (const proofElement of proof) {
      computedHash = hashPair(computedHash, proofElement);
    }
    return computedHash.toLowerCase() === root.toLowerCase();
  }
}
