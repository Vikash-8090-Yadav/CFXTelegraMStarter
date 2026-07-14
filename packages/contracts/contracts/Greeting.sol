// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Greeting {
    string public greeting;
    address public owner;

    event GreetingUpdated(string newGreeting, address indexed updatedBy);

    constructor(string memory _greeting) {
        greeting = _greeting;
        owner = msg.sender;
    }

    function setGreeting(string memory _greeting) external {
        greeting = _greeting;
        emit GreetingUpdated(_greeting, msg.sender);
    }
}
