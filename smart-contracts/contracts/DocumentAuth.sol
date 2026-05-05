// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

contract DocumentAuth is AccessControl {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");

    struct Document {
        address owner;
        string metadata;
        uint256 timestamp;
        bool revoked;
    }

    struct DocumentEvent {
        address actor;
        string action;
        uint256 timestamp;
    }

    mapping(bytes32 => Document) private documents;
    mapping(bytes32 => DocumentEvent[]) private history;
    mapping(bytes32 => bool) private exists;

    event DocumentRegistered(bytes32 indexed hash, address indexed owner, uint256 timestamp);
    event DocumentVerified(bytes32 indexed hash, bool isValid, uint256 timestamp);
    event DocumentRevoked(bytes32 indexed hash, address indexed by, uint256 timestamp);

    constructor(address admin) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        _grantRole(ISSUER_ROLE, admin);
        _grantRole(VERIFIER_ROLE, admin);
    }

    function registerDocument(bytes32 _hash, string calldata _metadata, address _owner) external onlyRole(ISSUER_ROLE) {
        require(_hash != bytes32(0), "Hash cannot be zero");
        require(_owner != address(0), "Owner cannot be zero address");
        require(!exists[_hash], "Document already registered");

        documents[_hash] = Document({ owner: _owner, metadata: _metadata, timestamp: block.timestamp, revoked: false });
        exists[_hash] = true;
        history[_hash].push(DocumentEvent({ actor: msg.sender, action: "registered", timestamp: block.timestamp }));

        emit DocumentRegistered(_hash, _owner, block.timestamp);
    }

    function verifyDocument(bytes32 _hash) external view returns (bool) {
        return exists[_hash] && !documents[_hash].revoked;
    }

    function getDocumentDetails(bytes32 _hash) external view returns (address owner, string memory metadata, uint256 timestamp, bool revoked) {
        require(exists[_hash], "Document not found");
        Document storage doc = documents[_hash];
        return (doc.owner, doc.metadata, doc.timestamp, doc.revoked);
    }

    function revokeDocument(bytes32 _hash) external onlyRole(ADMIN_ROLE) {
        require(exists[_hash], "Document not found");
        documents[_hash].revoked = true;
        history[_hash].push(DocumentEvent({ actor: msg.sender, action: "revoked", timestamp: block.timestamp }));

        emit DocumentRevoked(_hash, msg.sender, block.timestamp);
    }

    function getDocumentHistory(bytes32 _hash) external view returns (DocumentEvent[] memory) {
        require(exists[_hash], "Document not found");
        return history[_hash];
    }
}
