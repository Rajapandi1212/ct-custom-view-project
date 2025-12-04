
import { useCustomViewContext } from "@commercetools-frontend/application-shell-connectors";
import { useQuery } from '@apollo/client/react';
import { GRAPHQL_TARGETS } from '@commercetools-frontend/constants';
import FETCH_PRODUCT from './fetch-product.ctp.graphql';
import { ContentNotification } from "@commercetools-uikit/notifications";
import Text from '@commercetools-uikit/text';
import { getErrorMessage } from "../../helpers";
import LoadingSpinner from "@commercetools-uikit/loading-spinner";
import Spacings from "@commercetools-uikit/spacings";

const Poc = () => {
    const {hostUrl} = useCustomViewContext(
    (context) => ({
       hostUrl: context.hostUrl
    })
  );
   const url = new URL(hostUrl);
   const productId = url.pathname.split("/")[3];
   const { data:{product} = {}, loading, error } = useQuery(
    FETCH_PRODUCT,
    {
      variables: {
        id: productId,
      },
      context: {
        target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM,
      },
    }
  );
  
  if (error) {
    return (
      <ContentNotification type="error">
        <Text.Body>{getErrorMessage(error)}</Text.Body>
      </ContentNotification>
    );
  }

  if (!loading && !product?.id) {
    return (
      <ContentNotification type="info">
        <Text.Body >
          Product not found
        </Text.Body>
      </ContentNotification>
    );
  }
    return (
         <Spacings.Stack scale="m">
            {loading && <LoadingSpinner />}
            <Text.Headline as="h2">Product Info</Text.Headline>
            <Text.Body>{`This product have ${product?.skus?.length} SKUs.`}</Text.Body>
            <Text.Body>{`This product version is ${product?.version}`}</Text.Body>
            <Text.Body>{`This product has ${product?.masterData?.hasStagedChanges ? 'staged changes' : 'no staged changes'}`}</Text.Body>
        </Spacings.Stack>
    );
};

Poc.displayName = 'Poc';

export default Poc;