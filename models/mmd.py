import torch


def gaussian_kernel(x,y,sigma=1.0):

    x=x.unsqueeze(1)
    y=y.unsqueeze(0)

    dist=((x-y)**2).sum(2)

    return torch.exp(-dist/(2*sigma**2))


def mmd_loss(source,target):

    xx=gaussian_kernel(source,source).mean()
    yy=gaussian_kernel(target,target).mean()
    xy=gaussian_kernel(source,target).mean()

    return xx+yy-2*xy