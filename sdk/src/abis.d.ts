export declare const integratorRouterAbi: readonly [{
    readonly name: "buyWithHype";
    readonly type: "function";
    readonly stateMutability: "payable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "address";
            readonly name: "currency0";
        }, {
            readonly type: "address";
            readonly name: "currency1";
        }, {
            readonly type: "uint24";
            readonly name: "fee";
        }, {
            readonly type: "int24";
            readonly name: "tickSpacing";
        }, {
            readonly type: "address";
            readonly name: "hooks";
        }];
        readonly name: "key";
    }, {
        readonly type: "uint256";
        readonly name: "minTokens";
    }, {
        readonly type: "address";
        readonly name: "to";
    }, {
        readonly type: "address";
        readonly name: "integrator";
    }, {
        readonly type: "uint16";
        readonly name: "feeBps";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "tokens";
    }, {
        readonly type: "uint256";
        readonly name: "fee";
    }];
}, {
    readonly name: "buyExactTokensWithHype";
    readonly type: "function";
    readonly stateMutability: "payable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "address";
            readonly name: "currency0";
        }, {
            readonly type: "address";
            readonly name: "currency1";
        }, {
            readonly type: "uint24";
            readonly name: "fee";
        }, {
            readonly type: "int24";
            readonly name: "tickSpacing";
        }, {
            readonly type: "address";
            readonly name: "hooks";
        }];
        readonly name: "key";
    }, {
        readonly type: "uint256";
        readonly name: "tokensOut";
    }, {
        readonly type: "address";
        readonly name: "to";
    }, {
        readonly type: "address";
        readonly name: "integrator";
    }, {
        readonly type: "uint16";
        readonly name: "feeBps";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "tokens";
    }, {
        readonly type: "uint256";
        readonly name: "spentGross";
    }];
}, {
    readonly name: "sellForHype";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "address";
            readonly name: "currency0";
        }, {
            readonly type: "address";
            readonly name: "currency1";
        }, {
            readonly type: "uint24";
            readonly name: "fee";
        }, {
            readonly type: "int24";
            readonly name: "tickSpacing";
        }, {
            readonly type: "address";
            readonly name: "hooks";
        }];
        readonly name: "key";
    }, {
        readonly type: "uint256";
        readonly name: "tokensIn";
    }, {
        readonly type: "uint256";
        readonly name: "minHypeOut";
    }, {
        readonly type: "address";
        readonly name: "to";
    }, {
        readonly type: "address";
        readonly name: "integrator";
    }, {
        readonly type: "uint16";
        readonly name: "feeBps";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "hypeOut";
    }, {
        readonly type: "uint256";
        readonly name: "fee";
    }];
}, {
    readonly name: "buyWithQuote";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "address";
            readonly name: "currency0";
        }, {
            readonly type: "address";
            readonly name: "currency1";
        }, {
            readonly type: "uint24";
            readonly name: "fee";
        }, {
            readonly type: "int24";
            readonly name: "tickSpacing";
        }, {
            readonly type: "address";
            readonly name: "hooks";
        }];
        readonly name: "key";
    }, {
        readonly type: "uint256";
        readonly name: "quoteIn";
    }, {
        readonly type: "uint256";
        readonly name: "minTokens";
    }, {
        readonly type: "address";
        readonly name: "to";
    }, {
        readonly type: "address";
        readonly name: "integrator";
    }, {
        readonly type: "uint16";
        readonly name: "feeBps";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "tokens";
    }, {
        readonly type: "uint256";
        readonly name: "fee";
    }];
}, {
    readonly name: "buyExactTokensWithQuote";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "address";
            readonly name: "currency0";
        }, {
            readonly type: "address";
            readonly name: "currency1";
        }, {
            readonly type: "uint24";
            readonly name: "fee";
        }, {
            readonly type: "int24";
            readonly name: "tickSpacing";
        }, {
            readonly type: "address";
            readonly name: "hooks";
        }];
        readonly name: "key";
    }, {
        readonly type: "uint256";
        readonly name: "tokensOut";
    }, {
        readonly type: "uint256";
        readonly name: "maxQuoteIn";
    }, {
        readonly type: "address";
        readonly name: "to";
    }, {
        readonly type: "address";
        readonly name: "integrator";
    }, {
        readonly type: "uint16";
        readonly name: "feeBps";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "tokens";
    }, {
        readonly type: "uint256";
        readonly name: "spentGross";
    }];
}, {
    readonly name: "sellForQuote";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "address";
            readonly name: "currency0";
        }, {
            readonly type: "address";
            readonly name: "currency1";
        }, {
            readonly type: "uint24";
            readonly name: "fee";
        }, {
            readonly type: "int24";
            readonly name: "tickSpacing";
        }, {
            readonly type: "address";
            readonly name: "hooks";
        }];
        readonly name: "key";
    }, {
        readonly type: "uint256";
        readonly name: "tokensIn";
    }, {
        readonly type: "uint256";
        readonly name: "minQuoteOut";
    }, {
        readonly type: "address";
        readonly name: "to";
    }, {
        readonly type: "address";
        readonly name: "integrator";
    }, {
        readonly type: "uint16";
        readonly name: "feeBps";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "quoteOut";
    }, {
        readonly type: "uint256";
        readonly name: "fee";
    }];
}, {
    readonly name: "createHypeCoin";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "string";
            readonly name: "name";
        }, {
            readonly type: "string";
            readonly name: "symbol";
        }, {
            readonly type: "uint24";
            readonly name: "tradeFeePips";
        }, {
            readonly type: "bool";
            readonly name: "listingOn";
        }, {
            readonly type: "uint32";
            readonly name: "windowSecs";
        }, {
            readonly type: "bytes32";
            readonly name: "salt";
        }, {
            readonly type: "uint16";
            readonly name: "burnBps";
        }, {
            readonly type: "string";
            readonly name: "image";
        }, {
            readonly type: "string";
            readonly name: "description";
        }, {
            readonly type: "string";
            readonly name: "website";
        }, {
            readonly type: "string";
            readonly name: "twitter";
        }, {
            readonly type: "string";
            readonly name: "telegram";
        }, {
            readonly type: "string";
            readonly name: "discord";
        }, {
            readonly type: "string";
            readonly name: "metadataURI";
        }];
        readonly name: "p";
    }, {
        readonly type: "address";
        readonly name: "integrator";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }, {
        readonly type: "address";
        readonly name: "token";
    }];
}, {
    readonly name: "createQuoteCoin";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "string";
            readonly name: "name";
        }, {
            readonly type: "string";
            readonly name: "symbol";
        }, {
            readonly type: "uint24";
            readonly name: "tradeFeePips";
        }, {
            readonly type: "bool";
            readonly name: "listingOn";
        }, {
            readonly type: "uint32";
            readonly name: "windowSecs";
        }, {
            readonly type: "bytes32";
            readonly name: "salt";
        }, {
            readonly type: "uint16";
            readonly name: "burnBps";
        }, {
            readonly type: "string";
            readonly name: "image";
        }, {
            readonly type: "string";
            readonly name: "description";
        }, {
            readonly type: "string";
            readonly name: "website";
        }, {
            readonly type: "string";
            readonly name: "twitter";
        }, {
            readonly type: "string";
            readonly name: "telegram";
        }, {
            readonly type: "string";
            readonly name: "discord";
        }, {
            readonly type: "string";
            readonly name: "metadataURI";
        }];
        readonly name: "p";
    }, {
        readonly type: "address";
        readonly name: "quote";
    }, {
        readonly type: "address";
        readonly name: "integrator";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }, {
        readonly type: "address";
        readonly name: "token";
    }];
}, {
    readonly name: "createQuoteCoinAt";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "string";
            readonly name: "name";
        }, {
            readonly type: "string";
            readonly name: "symbol";
        }, {
            readonly type: "uint24";
            readonly name: "tradeFeePips";
        }, {
            readonly type: "bool";
            readonly name: "listingOn";
        }, {
            readonly type: "uint32";
            readonly name: "windowSecs";
        }, {
            readonly type: "bytes32";
            readonly name: "salt";
        }, {
            readonly type: "uint16";
            readonly name: "burnBps";
        }, {
            readonly type: "string";
            readonly name: "image";
        }, {
            readonly type: "string";
            readonly name: "description";
        }, {
            readonly type: "string";
            readonly name: "website";
        }, {
            readonly type: "string";
            readonly name: "twitter";
        }, {
            readonly type: "string";
            readonly name: "telegram";
        }, {
            readonly type: "string";
            readonly name: "discord";
        }, {
            readonly type: "string";
            readonly name: "metadataURI";
        }];
        readonly name: "p";
    }, {
        readonly type: "address";
        readonly name: "quote";
    }, {
        readonly type: "int24";
        readonly name: "startTick";
    }, {
        readonly type: "address";
        readonly name: "integrator";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }, {
        readonly type: "address";
        readonly name: "token";
    }];
}, {
    readonly name: "registerLaunch";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "address";
        readonly name: "factory";
    }, {
        readonly type: "uint256";
        readonly name: "coinId";
    }, {
        readonly type: "address";
        readonly name: "integrator";
    }];
    readonly outputs: readonly [];
}, {
    readonly name: "launchIntegratorOf";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "address";
        readonly name: "factory";
    }, {
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "address";
    }];
}, {
    readonly name: "MAX_INTEGRATOR_FEE_BPS";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [];
    readonly outputs: readonly [{
        readonly type: "uint16";
    }];
}, {
    readonly name: "IntegratorLaunch";
    readonly type: "event";
    readonly inputs: readonly [{
        readonly type: "address";
        readonly name: "integrator";
        readonly indexed: true;
    }, {
        readonly type: "address";
        readonly name: "factory";
        readonly indexed: true;
    }, {
        readonly type: "uint256";
        readonly name: "coinId";
        readonly indexed: true;
    }, {
        readonly type: "address";
        readonly name: "token";
    }, {
        readonly type: "address";
        readonly name: "creator";
    }, {
        readonly type: "address";
        readonly name: "quote";
    }, {
        readonly type: "bool";
        readonly name: "viaRouter";
    }];
}, {
    readonly name: "IntegratorTrade";
    readonly type: "event";
    readonly inputs: readonly [{
        readonly type: "address";
        readonly name: "integrator";
        readonly indexed: true;
    }, {
        readonly type: "uint256";
        readonly name: "coinId";
        readonly indexed: true;
    }, {
        readonly type: "address";
        readonly name: "trader";
        readonly indexed: true;
    }, {
        readonly type: "address";
        readonly name: "recipient";
    }, {
        readonly type: "address";
        readonly name: "quote";
    }, {
        readonly type: "bool";
        readonly name: "isBuy";
    }, {
        readonly type: "uint256";
        readonly name: "quoteAmount";
    }, {
        readonly type: "uint256";
        readonly name: "coinAmount";
    }, {
        readonly type: "uint256";
        readonly name: "integratorFee";
    }, {
        readonly type: "uint16";
        readonly name: "feeBps";
    }];
}];
/** CurveLaunchFactory (HYPE curve launches) and the fair-launch LaunchFactory share these. */
export declare const hypeFactoryAbi: readonly [{
    readonly name: "createCoin";
    readonly type: "function";
    readonly stateMutability: "payable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "string";
            readonly name: "name";
        }, {
            readonly type: "string";
            readonly name: "symbol";
        }, {
            readonly type: "uint24";
            readonly name: "tradeFeePips";
        }, {
            readonly type: "bool";
            readonly name: "listingOn";
        }, {
            readonly type: "uint32";
            readonly name: "windowSecs";
        }, {
            readonly type: "bytes32";
            readonly name: "salt";
        }, {
            readonly type: "uint16";
            readonly name: "burnBps";
        }, {
            readonly type: "string";
            readonly name: "image";
        }, {
            readonly type: "string";
            readonly name: "description";
        }, {
            readonly type: "string";
            readonly name: "website";
        }, {
            readonly type: "string";
            readonly name: "twitter";
        }, {
            readonly type: "string";
            readonly name: "telegram";
        }, {
            readonly type: "string";
            readonly name: "discord";
        }, {
            readonly type: "string";
            readonly name: "metadataURI";
        }];
        readonly name: "p";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }, {
        readonly type: "address";
        readonly name: "token";
    }];
}, {
    readonly name: "poolKey";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "address";
            readonly name: "currency0";
        }, {
            readonly type: "address";
            readonly name: "currency1";
        }, {
            readonly type: "uint24";
            readonly name: "fee";
        }, {
            readonly type: "int24";
            readonly name: "tickSpacing";
        }, {
            readonly type: "address";
            readonly name: "hooks";
        }];
    }];
}, {
    readonly name: "stage";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "uint8";
    }];
}, {
    readonly name: "tokenOf";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "address";
    }];
}, {
    readonly name: "listingOn";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "bool";
    }];
}, {
    readonly name: "window";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "uint64";
        readonly name: "openAt";
    }, {
        readonly type: "uint64";
        readonly name: "closeAt";
    }];
}, {
    readonly name: "progressBps";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
    }];
}, {
    readonly name: "canGraduate";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "bool";
    }];
}, {
    readonly name: "curveClosed";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "bool";
    }];
}, {
    readonly name: "curveLiquidity";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
    }];
}, {
    readonly name: "graduationLiquidityOf";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
    }];
}, {
    readonly name: "CoinCreated";
    readonly type: "event";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
        readonly indexed: true;
    }, {
        readonly type: "address";
        readonly name: "token";
        readonly indexed: true;
    }, {
        readonly type: "address";
        readonly name: "creator";
        readonly indexed: true;
    }, {
        readonly type: "uint24";
        readonly name: "tradeFeePips";
    }, {
        readonly type: "bool";
        readonly name: "listingOn";
    }, {
        readonly type: "uint64";
        readonly name: "openAt";
    }, {
        readonly type: "uint64";
        readonly name: "closeAt";
    }];
}];
export declare const quoteFactoryAbi: readonly [{
    readonly name: "createCoin";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "string";
            readonly name: "name";
        }, {
            readonly type: "string";
            readonly name: "symbol";
        }, {
            readonly type: "uint24";
            readonly name: "tradeFeePips";
        }, {
            readonly type: "bool";
            readonly name: "listingOn";
        }, {
            readonly type: "uint32";
            readonly name: "windowSecs";
        }, {
            readonly type: "bytes32";
            readonly name: "salt";
        }, {
            readonly type: "uint16";
            readonly name: "burnBps";
        }, {
            readonly type: "string";
            readonly name: "image";
        }, {
            readonly type: "string";
            readonly name: "description";
        }, {
            readonly type: "string";
            readonly name: "website";
        }, {
            readonly type: "string";
            readonly name: "twitter";
        }, {
            readonly type: "string";
            readonly name: "telegram";
        }, {
            readonly type: "string";
            readonly name: "discord";
        }, {
            readonly type: "string";
            readonly name: "metadataURI";
        }];
        readonly name: "p";
    }, {
        readonly type: "address";
        readonly name: "quote";
    }, {
        readonly type: "uint256";
        readonly name: "commitAmount";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }, {
        readonly type: "address";
        readonly name: "token";
    }];
}, {
    readonly name: "createCoinAt";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "string";
            readonly name: "name";
        }, {
            readonly type: "string";
            readonly name: "symbol";
        }, {
            readonly type: "uint24";
            readonly name: "tradeFeePips";
        }, {
            readonly type: "bool";
            readonly name: "listingOn";
        }, {
            readonly type: "uint32";
            readonly name: "windowSecs";
        }, {
            readonly type: "bytes32";
            readonly name: "salt";
        }, {
            readonly type: "uint16";
            readonly name: "burnBps";
        }, {
            readonly type: "string";
            readonly name: "image";
        }, {
            readonly type: "string";
            readonly name: "description";
        }, {
            readonly type: "string";
            readonly name: "website";
        }, {
            readonly type: "string";
            readonly name: "twitter";
        }, {
            readonly type: "string";
            readonly name: "telegram";
        }, {
            readonly type: "string";
            readonly name: "discord";
        }, {
            readonly type: "string";
            readonly name: "metadataURI";
        }];
        readonly name: "p";
    }, {
        readonly type: "address";
        readonly name: "quote";
    }, {
        readonly type: "uint256";
        readonly name: "commitAmount";
    }, {
        readonly type: "int24";
        readonly name: "startTick";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }, {
        readonly type: "address";
        readonly name: "token";
    }];
}, {
    readonly name: "poolKey";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "address";
            readonly name: "currency0";
        }, {
            readonly type: "address";
            readonly name: "currency1";
        }, {
            readonly type: "uint24";
            readonly name: "fee";
        }, {
            readonly type: "int24";
            readonly name: "tickSpacing";
        }, {
            readonly type: "address";
            readonly name: "hooks";
        }];
    }];
}, {
    readonly name: "stage";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "uint8";
    }];
}, {
    readonly name: "tokenOf";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "address";
    }];
}, {
    readonly name: "quoteOf";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "address";
    }];
}, {
    readonly name: "window";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "uint64";
        readonly name: "openAt";
    }, {
        readonly type: "uint64";
        readonly name: "closeAt";
    }];
}, {
    readonly name: "CoinCreated";
    readonly type: "event";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
        readonly indexed: true;
    }, {
        readonly type: "address";
        readonly name: "token";
        readonly indexed: true;
    }, {
        readonly type: "address";
        readonly name: "creator";
        readonly indexed: true;
    }, {
        readonly type: "address";
        readonly name: "quote";
    }, {
        readonly type: "uint24";
        readonly name: "tradeFeePips";
    }, {
        readonly type: "bool";
        readonly name: "listingOn";
    }, {
        readonly type: "uint64";
        readonly name: "openAt";
    }, {
        readonly type: "uint64";
        readonly name: "closeAt";
    }];
}];
export declare const hypeRouterAbi: readonly [{
    readonly name: "swapExactHypeForTokens";
    readonly type: "function";
    readonly stateMutability: "payable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "address";
            readonly name: "currency0";
        }, {
            readonly type: "address";
            readonly name: "currency1";
        }, {
            readonly type: "uint24";
            readonly name: "fee";
        }, {
            readonly type: "int24";
            readonly name: "tickSpacing";
        }, {
            readonly type: "address";
            readonly name: "hooks";
        }];
        readonly name: "key";
    }, {
        readonly type: "uint256";
        readonly name: "minTokens";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "tokens";
    }];
}, {
    readonly name: "swapExactTokensForHype";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "address";
            readonly name: "currency0";
        }, {
            readonly type: "address";
            readonly name: "currency1";
        }, {
            readonly type: "uint24";
            readonly name: "fee";
        }, {
            readonly type: "int24";
            readonly name: "tickSpacing";
        }, {
            readonly type: "address";
            readonly name: "hooks";
        }];
        readonly name: "key";
    }, {
        readonly type: "uint256";
        readonly name: "tokensIn";
    }, {
        readonly type: "uint256";
        readonly name: "minHype";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "hypeOut";
    }];
}];
export declare const quoteRouterAbi: readonly [{
    readonly name: "buyExactIn";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "address";
            readonly name: "currency0";
        }, {
            readonly type: "address";
            readonly name: "currency1";
        }, {
            readonly type: "uint24";
            readonly name: "fee";
        }, {
            readonly type: "int24";
            readonly name: "tickSpacing";
        }, {
            readonly type: "address";
            readonly name: "hooks";
        }];
        readonly name: "key";
    }, {
        readonly type: "uint256";
        readonly name: "quoteIn";
    }, {
        readonly type: "uint256";
        readonly name: "minTokens";
    }, {
        readonly type: "address";
        readonly name: "to";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "tokens";
    }];
}, {
    readonly name: "sellExactIn";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "address";
            readonly name: "currency0";
        }, {
            readonly type: "address";
            readonly name: "currency1";
        }, {
            readonly type: "uint24";
            readonly name: "fee";
        }, {
            readonly type: "int24";
            readonly name: "tickSpacing";
        }, {
            readonly type: "address";
            readonly name: "hooks";
        }];
        readonly name: "key";
    }, {
        readonly type: "uint256";
        readonly name: "tokensIn";
    }, {
        readonly type: "uint256";
        readonly name: "minQuote";
    }, {
        readonly type: "address";
        readonly name: "to";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "quoteOut";
    }];
}];
export declare const creatorFeesAbi: readonly [{
    readonly name: "acceptCreator";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [];
}, {
    readonly name: "creatorOf";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "address";
    }];
}, {
    readonly name: "pendingCreator";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "coinId";
    }];
    readonly outputs: readonly [{
        readonly type: "address";
    }];
}];
export declare const v4QuoterAbi: readonly [{
    readonly name: "quoteExactInputSingle";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "tuple";
        readonly components: readonly [{
            readonly type: "tuple";
            readonly components: readonly [{
                readonly type: "address";
                readonly name: "currency0";
            }, {
                readonly type: "address";
                readonly name: "currency1";
            }, {
                readonly type: "uint24";
                readonly name: "fee";
            }, {
                readonly type: "int24";
                readonly name: "tickSpacing";
            }, {
                readonly type: "address";
                readonly name: "hooks";
            }];
            readonly name: "poolKey";
        }, {
            readonly type: "bool";
            readonly name: "zeroForOne";
        }, {
            readonly type: "uint128";
            readonly name: "exactAmount";
        }, {
            readonly type: "bytes";
            readonly name: "hookData";
        }];
        readonly name: "params";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
        readonly name: "amountOut";
    }, {
        readonly type: "uint256";
        readonly name: "gasEstimate";
    }];
}];
export declare const erc20Abi: readonly [{
    readonly name: "name";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [];
    readonly outputs: readonly [{
        readonly type: "string";
    }];
}, {
    readonly name: "symbol";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [];
    readonly outputs: readonly [{
        readonly type: "string";
    }];
}, {
    readonly name: "decimals";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [];
    readonly outputs: readonly [{
        readonly type: "uint8";
    }];
}, {
    readonly name: "totalSupply";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [];
    readonly outputs: readonly [{
        readonly type: "uint256";
    }];
}, {
    readonly name: "balanceOf";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "address";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
    }];
}, {
    readonly name: "allowance";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "address";
        readonly name: "owner";
    }, {
        readonly type: "address";
        readonly name: "spender";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
    }];
}, {
    readonly name: "approve";
    readonly type: "function";
    readonly stateMutability: "nonpayable";
    readonly inputs: readonly [{
        readonly type: "address";
        readonly name: "spender";
    }, {
        readonly type: "uint256";
        readonly name: "amount";
    }];
    readonly outputs: readonly [{
        readonly type: "bool";
    }];
}];
/** StockVault: the keeper-posted price of a stock token. */
export declare const stockVaultAbi: readonly [{
    readonly name: "price";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [];
    readonly outputs: readonly [{
        readonly type: "uint256";
    }];
}, {
    readonly name: "priceAt";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [];
    readonly outputs: readonly [{
        readonly type: "uint64";
    }];
}, {
    readonly name: "maxAge";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [];
    readonly outputs: readonly [{
        readonly type: "uint32";
    }];
}, {
    readonly name: "paused";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [];
    readonly outputs: readonly [{
        readonly type: "bool";
    }];
}, {
    readonly name: "previewMint";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "usdcIn";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
    }];
}, {
    readonly name: "previewRedeem";
    readonly type: "function";
    readonly stateMutability: "view";
    readonly inputs: readonly [{
        readonly type: "uint256";
        readonly name: "tokensIn";
    }];
    readonly outputs: readonly [{
        readonly type: "uint256";
    }];
}];
