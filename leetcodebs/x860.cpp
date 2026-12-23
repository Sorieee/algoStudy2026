//
// Created by Administrator on 2026/12/23.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    bool lemonadeChange(vector<int>& bills) {
        int count[3] = {0, 0, 0};
        for (int i = 0; i < bills.size(); i++) {
            int bill = bills[i];
            if (bill == 5) {
                count[0]++;
            } else if (bill == 10) {
                count[1]++;
                count[0]--;
                if (count[0] < 0) {
                    return false;
                }
            } else {
                count[2]++;
                if (count[1] > 0) {
                    count[1]--;
                    count[0]--;
                } else {
                    count[0] -= 3;
                }
                if (count[1] < 0 || count[0] < 0) {
                    return false;
                }
            }
        }
        return true;
    }
};