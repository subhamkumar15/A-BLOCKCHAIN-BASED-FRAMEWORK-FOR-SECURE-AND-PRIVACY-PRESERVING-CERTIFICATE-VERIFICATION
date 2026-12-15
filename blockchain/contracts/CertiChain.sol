// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title CertiChain
 * @notice A Blockchain-Based Framework for Secure and Privacy-Preserving Certificate Verification
 * @dev Anchors certificate cryptographic hashes, Merkle roots, and issuer statuses without storing PII on-chain.
 */
contract CertiChain {
    // --- STATE VARIABLES ---
    address public admin;
    bool public paused;

    struct Issuer {
        string orgName;
        string licenseNumber;
        bool isAuthorized;
        bool isRegistered;
        uint256 registeredAt;
    }

    struct Certificate {
        bytes32 documentHash;
        string metadataHash; // IPFS or off-chain encrypted metadata CID/hash
        address issuer;
        uint256 issueDate;
        uint256 expiryDate; // 0 indicates permanent validity
        bool isRevoked;
        string revocationReason;
        uint256 revokedAt;
        bool exists;
    }

    struct BatchRoot {
        string batchId;
        uint256 certificateCount;
        address issuer;
        uint256 registeredAt;
        string metadataUri;
        bool exists;
    }

    // Mappings
    mapping(address => Issuer) public issuers;
    mapping(string => Certificate) private certificates; // certId => Certificate
    mapping(bytes32 => string) private hashToCertId; // documentHash => certId
    mapping(bytes32 => BatchRoot) public batchRoots; // merkleRoot => BatchRoot

    // Counters for telemetry
    uint256 public totalCertificatesIssued;
    uint256 public totalCertificatesRevoked;
    uint256 public totalBatchesAnchored;
    uint256 public totalIssuersCount;

    // --- EVENTS ---
    event IssuerRegistered(address indexed issuer, string orgName, string licenseNumber, uint256 timestamp);
    event IssuerStatusUpdated(address indexed issuer, bool isAuthorized, uint256 timestamp);
    event CertificateIssued(string indexed certId, bytes32 indexed documentHash, address indexed issuer, uint256 issueDate, uint256 expiryDate);
    event CertificateRevoked(string indexed certId, address indexed revokedBy, string reason, uint256 timestamp);
    event BatchRootRegistered(bytes32 indexed merkleRoot, string batchId, uint256 count, address indexed issuer, uint256 timestamp);
    event EmergencyPauseToggled(bool isPaused, address indexed admin);

    // --- MODIFIERS ---
    modifier onlyAdmin() {
        require(msg.sender == admin, "CertiChain: Caller is not the protocol admin");
        _;
    }

    modifier onlyAuthorizedIssuer() {
        require(
            msg.sender == admin || (issuers[msg.sender].isRegistered && issuers[msg.sender].isAuthorized),
            "CertiChain: Caller is not an authorized issuer"
        );
        _;
    }

    modifier whenNotPaused() {
        require(!paused, "CertiChain: Contract is currently paused for emergency maintenance");
        _;
    }

    constructor() {
        admin = msg.sender;
        paused = false;
        // Register deployer as an authorized authority
        issuers[msg.sender] = Issuer({
            orgName: "CertiChain Root Authority",
            licenseNumber: "GOV-ROOT-001",
            isAuthorized: true,
            isRegistered: true,
            registeredAt: block.timestamp
        });
        totalIssuersCount = 1;
        emit IssuerRegistered(msg.sender, "CertiChain Root Authority", "GOV-ROOT-001", block.timestamp);
    }

    // --- ADMIN & ISSUER MANAGEMENT ---
    function registerIssuer(
        address _issuer,
        string memory _orgName,
        string memory _licenseNumber
    ) external onlyAdmin {
        require(_issuer != address(0), "Invalid issuer address");
        require(!issuers[_issuer].isRegistered, "Issuer already registered");

        issuers[_issuer] = Issuer({
            orgName: _orgName,
            licenseNumber: _licenseNumber,
            isAuthorized: true,
            isRegistered: true,
            registeredAt: block.timestamp
        });
        totalIssuersCount++;
        emit IssuerRegistered(_issuer, _orgName, _licenseNumber, block.timestamp);
    }

    function setIssuerStatus(address _issuer, bool _isAuthorized) external onlyAdmin {
        require(issuers[_issuer].isRegistered, "Issuer is not registered");
        issuers[_issuer].isAuthorized = _isAuthorized;
        emit IssuerStatusUpdated(_issuer, _isAuthorized, block.timestamp);
    }

    function togglePause() external onlyAdmin {
        paused = !paused;
        emit EmergencyPauseToggled(paused, msg.sender);
    }

    // --- CERTIFICATE ISSUANCE & REVOCATION ---
    function issueCertificate(
        string memory _certId,
        bytes32 _documentHash,
        string memory _metadataHash,
        uint256 _issueDate,
        uint256 _expiryDate
    ) external onlyAuthorizedIssuer whenNotPaused {
        require(bytes(_certId).length > 0, "Certificate ID cannot be empty");
        require(_documentHash != bytes32(0), "Invalid document hash");
        require(!certificates[_certId].exists, "Certificate with this ID already registered");
        require(bytes(hashToCertId[_documentHash]).length == 0, "Document hash already registered to another certificate");

        certificates[_certId] = Certificate({
            documentHash: _documentHash,
            metadataHash: _metadataHash,
            issuer: msg.sender,
            issueDate: _issueDate > 0 ? _issueDate : block.timestamp,
            expiryDate: _expiryDate,
            isRevoked: false,
            revocationReason: "",
            revokedAt: 0,
            exists: true
        });

        hashToCertId[_documentHash] = _certId;
        totalCertificatesIssued++;

        emit CertificateIssued(_certId, _documentHash, msg.sender, _issueDate, _expiryDate);
    }

    function revokeCertificate(
        string memory _certId,
        string memory _reason
    ) external onlyAuthorizedIssuer whenNotPaused {
        require(certificates[_certId].exists, "Certificate does not exist");
        require(!certificates[_certId].isRevoked, "Certificate is already revoked");

        // Issuers can only revoke certificates they issued, unless admin
        if (msg.sender != admin) {
            require(certificates[_certId].issuer == msg.sender, "Caller did not issue this certificate");
        }

        certificates[_certId].isRevoked = true;
        certificates[_certId].revocationReason = _reason;
        certificates[_certId].revokedAt = block.timestamp;
        totalCertificatesRevoked++;

        emit CertificateRevoked(_certId, msg.sender, _reason, block.timestamp);
    }

    // --- BATCH ISSUANCE VIA MERKLE ROOTS ---
    function registerBatchRoot(
        bytes32 _merkleRoot,
        string memory _batchId,
        uint256 _certificateCount,
        string memory _metadataUri
    ) external onlyAuthorizedIssuer whenNotPaused {
        require(_merkleRoot != bytes32(0), "Invalid Merkle root");
        require(!batchRoots[_merkleRoot].exists, "Batch root already registered");

        batchRoots[_merkleRoot] = BatchRoot({
            batchId: _batchId,
            certificateCount: _certificateCount,
            issuer: msg.sender,
            registeredAt: block.timestamp,
            metadataUri: _metadataUri,
            exists: true
        });

        totalBatchesAnchored++;
        emit BatchRootRegistered(_merkleRoot, _batchId, _certificateCount, msg.sender, block.timestamp);
    }

    // --- VERIFICATION FUNCTIONS ---
    function verifyCertificate(string memory _certId)
        external
        view
        returns (
            bool exists,
            bool isRevoked,
            bytes32 documentHash,
            address issuer,
            uint256 issueDate,
            uint256 expiryDate,
            bool isExpired,
            string memory revocationReason
        )
    {
        Certificate memory cert = certificates[_certId];
        if (!cert.exists) {
            return (false, false, bytes32(0), address(0), 0, 0, false, "");
        }

        bool expired = cert.expiryDate > 0 && block.timestamp > cert.expiryDate;
        return (
            true,
            cert.isRevoked,
            cert.documentHash,
            cert.issuer,
            cert.issueDate,
            cert.expiryDate,
            expired,
            cert.revocationReason
        );
    }

    function verifyByHash(bytes32 _documentHash)
        external
        view
        returns (
            bool exists,
            string memory certId,
            bool isRevoked,
            address issuer,
            uint256 issueDate,
            uint256 expiryDate,
            bool isExpired,
            string memory revocationReason
        )
    {
        string memory id = hashToCertId[_documentHash];
        if (bytes(id).length == 0) {
            return (false, "", false, address(0), 0, 0, false, "");
        }

        Certificate memory cert = certificates[id];
        bool expired = cert.expiryDate > 0 && block.timestamp > cert.expiryDate;
        return (
            true,
            id,
            cert.isRevoked,
            cert.issuer,
            cert.issueDate,
            cert.expiryDate,
            expired,
            cert.revocationReason
        );
    }

    function verifyMerkleProof(
        bytes32 _merkleRoot,
        bytes32 _leafHash,
        bytes32[] memory _proof
    ) public pure returns (bool) {
        bytes32 computedHash = _leafHash;
        for (uint256 i = 0; i < _proof.length; i++) {
            bytes32 proofElement = _proof[i];
            if (computedHash <= proofElement) {
                // Hash(current, element)
                computedHash = keccak256(abi.encodePacked(computedHash, proofElement));
            } else {
                // Hash(element, current)
                computedHash = keccak256(abi.encodePacked(proofElement, computedHash));
            }
        }
        return computedHash == _merkleRoot;
    }

    function verifyBatchCertificate(
        bytes32 _merkleRoot,
        bytes32 _leafHash,
        bytes32[] memory _proof
    ) external view returns (bool rootExists, bool proofValid, address issuer, uint256 registeredAt) {
        BatchRoot memory batch = batchRoots[_merkleRoot];
        if (!batch.exists) {
            return (false, false, address(0), 0);
        }

        bool valid = verifyMerkleProof(_merkleRoot, _leafHash, _proof);
        return (true, valid, batch.issuer, batch.registeredAt);
    }
}
