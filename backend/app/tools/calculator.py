# app/tools/calculator.py

import ast
import operator as op
from app.tools.base_tool import BaseTool


class CalculatorTool(BaseTool):
    name = "calculator"
    description = "Evaluate mathematical expressions safely."

    async def run(self, query: str):

        allowed_ops = {
            ast.Add: op.add,
            ast.Sub: op.sub,
            ast.Mult: op.mul,
            ast.Div: op.truediv,
            ast.Pow: op.pow,
        }

        def eval_expr(expr):
            if isinstance(expr, ast.Num):
                return expr.n
            elif isinstance(expr, ast.BinOp):
                return allowed_ops[type(expr.op)](
                    eval_expr(expr.left),
                    eval_expr(expr.right)
                )
            else:
                raise ValueError("Invalid expression")

        node = ast.parse(query, mode='eval').body
        return str(eval_expr(node))