//
// Created by Administrator on 2026/12/23.
//
#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {
        for (int i = 0; i < gas.size();) {
            if (gas[i] >= cost[i]) {
                int cur = i;
                int pre = -1;
                int left = 0;
                int leftState = gas.size();
                bool success = true;
                while (leftState-- >= 0) {
                    if (pre != -1) {
                        left -= cost[pre];
                    }
                    if (left < 0) {
                        success = false;
                        break;
                    }
                    left += gas[cur];
                    pre = cur;
                    cur++;
                    if (cur == gas.size()) {
                        cur = 0;
                    }
                }
                if (success) {
                    return i;
                }
                if (cur <= i) {
                    return -1;
                }
                i = cur;
            } else {
                i++;
            }
        }
        return -1;
    }
};
int main() {
    Solution s;
    vector<int> gas = {5,8,2,8};
    vector<int> cost = {6,5,6,6};
    cout << s.canCompleteCircuit(gas, cost) << endl;
}